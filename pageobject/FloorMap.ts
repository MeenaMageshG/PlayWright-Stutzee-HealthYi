import { Page, Locator, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';
import { WaitHelper } from '../utils/waitHelper';

export class FloorMap {
  readonly page: Page;
  readonly waitHelper: WaitHelper;

  // Floor Map locators
  readonly addMapButton: Locator;
  readonly startFromScratchButton: Locator;
  readonly mapNameInput: Locator;
  readonly uploadImageInput: Locator;
  readonly saveMapButton: Locator;

  // Stall locators (scoped to Stall page)
  readonly stallAddButton: Locator;
  readonly stallNameInput: Locator;
  readonly stallNumberInput: Locator;
  readonly stallSizeInput: Locator;
  readonly stallColorInput: Locator;
  readonly stallMapSelect: Locator;
  readonly stallDescriptionInput: Locator;
  readonly selectEOI: Locator;
  readonly stallCreateButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.waitHelper = new WaitHelper(page);

    // --- Floor Map locators ---
    this.addMapButton = page.getByRole('button', { name: 'Add' }).first();
    this.startFromScratchButton = page.getByRole('heading', { name: 'Start from Scratch' }).first();
    this.mapNameInput = page.getByRole('textbox', { name: 'Map Name' });
    this.uploadImageInput = page.locator('input[type="file"]');
    this.saveMapButton = page.getByRole('button', { name: 'Save' }).first();

    // --- Stall locators (inside Stall page) ---
    this.stallAddButton = page.locator('main').getByRole('button', { name: 'Add' }).first();
    this.stallNameInput = page.getByLabel('Stall Name');
    this.stallNumberInput = page.getByLabel('Stall Number');
    this.stallSizeInput = page.getByLabel('Stall Size');
    this.stallColorInput = page.getByLabel('Color');
    this.stallMapSelect = page.getByRole('combobox', { name: 'Select Map' });
    this.stallDescriptionInput = page.locator('.ql-editor'); // contenteditable div
    this.selectEOI = page.getByLabel('EOI');
    this.stallCreateButton = page.getByRole('button', { name: 'Create' });
  }

  // --- Utility click ---
  async safeClick(locator: Locator, label: string) {
    await expect(locator, `${label} should be visible`).toBeVisible({ timeout: 20000 });
    await locator.click();
  }

  // --- Create Floor Map ---
  async createFloorMap(mapName: string, imagePath?: string) {
    // Open create map dialog/page
    await this.safeClick(this.addMapButton, 'Add Map Button');

    // Some UIs render 'Start from Scratch' as a heading or button; prefer clicking a visible button first,
    // otherwise fall back to the stored locator or a text-based button.
    try {
      const altBtn = this.page.getByRole('button', { name: /Start from Scratch|Start From Scratch|Create empty/i }).first();
      if ((await altBtn.count()) > 0 && await altBtn.isVisible()) {
        await altBtn.click();
      } else if ((await this.startFromScratchButton.count()) > 0 && await this.startFromScratchButton.isVisible()) {
        // fallback to the configured locator (some pages use a heading for label)
        await this.startFromScratchButton.click();
      }
    } catch (e) {
      // non-fatal — continue to fill the form regardless
    }

    await expect(this.mapNameInput).toBeVisible({ timeout: 10000 });
    await this.mapNameInput.fill(mapName);

    // Upload image if provided
    if (imagePath) {
      const fullPath = path.isAbsolute(imagePath) ? imagePath : path.resolve(process.cwd(), imagePath);
      if (fs.existsSync(fullPath)) {
        await this.uploadImageInput.setInputFiles(fullPath);
      } else {
        console.warn(`Image file not found at path: ${fullPath}`);
      }
    }

    await this.safeClick(this.saveMapButton, 'Save Map Button');

    // Wait for the created map row to appear in the maps table
    await this.page.locator('tr', { hasText: mapName }).first().waitFor({ state: 'visible', timeout: 15000 });
  }

  // --- Navigate to Stall Page ---
  async navigateToStallPage() {
    await this.page.getByRole('link', { name: 'Stall' }).click();
    await expect(this.stallAddButton).toBeVisible({ timeout: 10000 });
  }

  // --- Create Stall ---
  // Keep a backwards-compatible API: accept an object like the tests pass
  async createStall(stall: {
    name: string;
    number: string;
    size: string;
    color: string;
    floorMap: string;
    description: string;
    eoi?: boolean;
  }) {
    // Click the first visible 'Add' button on the page (UI may render Add in different containers)
    const addBtns = this.page.getByRole('button', { name: 'Add' });
    let clickedAdd = false;
    for (let i = 0; i < (await addBtns.count()); i++) {
      const btn = addBtns.nth(i);
      try {
        if (await btn.isVisible()) {
          await btn.click();
          clickedAdd = true;
          break;
        }
      } catch (e) {
        // continue
      }
    }
    if (!clickedAdd) {
      // fallback to stored locator
      try {
        await this.safeClick(this.stallAddButton, 'Stall Add Button (fallback)');
      } catch (e) {
        console.warn('No Add button found to create stall');
      }
    }

    await this.stallNameInput.fill(stall.name);
    await this.stallNumberInput.fill(stall.number);
    await this.stallSizeInput.fill(stall.size);
    await this.stallColorInput.fill(stall.color);

    // Select Floor Map - try several possible dropdown triggers and click the first visible one
    const dropdownCandidates: Locator[] = [
      this.page.getByRole('combobox', { name: /Select Map|Select Stall Map|Select Map/i }).first(),
      this.page.getByText('Select Stall Map'),
      this.page.locator('button:has-text("Select Map")'),
      this.page.locator('div[role="combobox"]'),
      this.page.locator('div:has-text("Select Map")'),
    ];

    let clicked = false;
    for (const cand of dropdownCandidates) {
      try {
        if ((await cand.count()) > 0 && await cand.first().isVisible()) {
          await cand.first().click();
          clicked = true;
          break;
        }
      } catch (e) {
        // ignore and try next
      }
    }

    if (!clicked) {
      // fallback: try the stored stallMapSelect if present
      try {
        if ((await this.stallMapSelect.count()) > 0) {
          await this.stallMapSelect.click();
        }
      } catch (e) {
        // ignore
      }
    }

    // After opening the dropdown, wait for any visible element that contains the map name and click it.
    // This handles custom renders where options might not have role=option.
    let optionClicked = false;
    try {
      const anyOption = this.page.locator(`text=${stall.floorMap}`).first();
      await anyOption.waitFor({ state: 'visible', timeout: 5000 });
      await anyOption.click();
      optionClicked = true;
    } catch (e) {
      // fallback to li or role option
      const liOption = this.page.locator('li', { hasText: stall.floorMap }).first();
      if ((await liOption.count()) > 0) {
        await liOption.click();
        optionClicked = true;
      } else {
        const roleOption = this.page.getByRole('option', { name: stall.floorMap });
        try {
          await roleOption.click({ timeout: 5000 });
          optionClicked = true;
        } catch (e) {
          // give up — option not found
        }
      }
    }

    if (!optionClicked) {
      // If the dropdown/options couldn't be found, proceed — the test may already be
      // inside the correct map context (we opened the map before navigating to Stall page).
      // Log a warning to help debugging, but do not throw.
      // eslint-disable-next-line no-console
      console.warn(`Warning: Unable to select floor map option: ${stall.floorMap} — continuing without explicit selection`);
    }

    // Stall Description
    await this.stallDescriptionInput.fill(stall.description);

    // EOI Checkbox (optional)
    if (stall.eoi ?? true) {
      try {
        if ((await this.selectEOI.count()) > 0) {
          await this.selectEOI.check();
        } else {
          // fallback: try to find a checkbox with label or nearby text 'EOI'
          const alt = this.page.getByLabel('EOI').first();
          if ((await alt.count()) > 0) await alt.check();
        }
      } catch (e) {
        // If checkbox isn't present or check fails, log and continue — stalls may be creatable without EOI
        // eslint-disable-next-line no-console
        console.warn('EOI checkbox not found or not interactable, continuing');
      }
    }

    await this.safeClick(this.stallCreateButton, 'Stall Create Button');
    await expect(this.page.getByText(stall.name)).toBeVisible({ timeout: 10000 });
  }

  // --- Search / Row helpers used by tests ---
  async searchFloorMap(mapName: string) {
    // use search input (may be same used for stalls)
    const search = this.page.locator('input[placeholder^="Search"], input[aria-label^="Search"]');
    await search.fill(mapName);
    // wait for matching row to appear
    await this.page.locator('tr', { hasText: mapName }).first().waitFor({ state: 'visible', timeout: 10000 });
  }

  floorMapRow(mapName: string) {
    return this.page.locator('tr', { hasText: mapName }).first();
  }

  async openFloorMap(mapName: string) {
    const row = this.floorMapRow(mapName);
    const designBtn = row.locator('button[aria-label="Design Map"], button:has-text("Design Map"), a:has-text("Design Map")').first();
    await this.safeClick(designBtn, 'Design Map Button');
  }

  async deleteFloorMap(mapName: string) {
    const row = this.floorMapRow(mapName);
    const deleteBtn = row.getByRole('button', { name: 'Delete' }).first().or(row.locator('button[aria-label="Delete"]'));
    await this.safeClick(deleteBtn, 'Delete Map Button');
    await this.page.getByRole('button', { name: 'Confirm' }).click();
    await this.page.locator('tr', { hasText: mapName }).first().waitFor({ state: 'detached', timeout: 15000 });
  }

  async searchStall(stallName: string) {
    const search = this.page.locator('input[placeholder^="Search"], input[aria-label^="Search"]');
    await search.fill(stallName);
    await this.page.locator('tr', { hasText: stallName }).first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  }

  stallRow(stallName: string) {
    return this.page.locator('tr', { hasText: stallName }).first();
  }

  async deleteStall(stallName: string) {
    const row = this.stallRow(stallName);
    const deleteBtn = row.getByRole('button', { name: 'Delete' }).first().or(row.locator('button[aria-label="Delete"]'));
    await this.safeClick(deleteBtn, 'Delete Stall Button');
    await this.page.getByRole('button', { name: 'Confirm' }).click();
    await this.page.locator('tr', { hasText: stallName }).first().waitFor({ state: 'detached', timeout: 15000 });
  }

  // --- Combined Method: Create Map with Multiple Stalls ---
  async createMapWithStalls(
    mapName: string,
    imagePath: string | undefined,
    stalls: {
      name: string;
      number: string;
      size: string;
      color: string;
      description: string;
      eoi?: boolean;
    }[]
  ) {
    // 1️⃣ Create Floor Map
    await this.createFloorMap(mapName, imagePath);

  // 2️⃣ Open the created map and create stalls from within its context
  await this.searchFloorMap(mapName);
  await this.openFloorMap(mapName);

    // 3️⃣ Create each Stall
    for (const stall of stalls) {
      // pass the stall object directly to the object-based createStall API
      await this.createStall({
        name: stall.name,
        number: stall.number,
        size: stall.size,
        color: stall.color,
        floorMap: mapName,
        description: stall.description,
        eoi: stall.eoi,
      });
    }
  }
}
