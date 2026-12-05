import { AdCategoryChoice } from '../models/adCategory.model.js';
import { dataVersion } from './reportCache.service.js';

/** ED / GLP chosen by hand on the Ad groups page, as name lists for the aggregation. */
export interface CategoryOverrides {
  edAds: string[];
  glpAds: string[];
  edOffers: string[];
  glpOffers: string[];
}

export const NO_OVERRIDES: CategoryOverrides = { edAds: [], glpAds: [], edOffers: [], glpOffers: [] };

let memo: { version: string; value: CategoryOverrides } | null = null;

/**
 * The saved choices, re-read whenever the data version changes (every Ad groups save bumps
 * it), so every serverless instance picks up a change on its next request.
 */
export async function loadCategoryOverrides(): Promise<CategoryOverrides> {
  const version = await dataVersion();
  if (memo && memo.version === version) return memo.value;
  const rows = await AdCategoryChoice.find({}, { kind: 1, name: 1, category: 1, _id: 0 }).lean();
  const value: CategoryOverrides = { edAds: [], glpAds: [], edOffers: [], glpOffers: [] };
  for (const r of rows) {
    const list = r.kind === 'ad' ? (r.category === 'ED' ? value.edAds : value.glpAds) : r.category === 'ED' ? value.edOffers : value.glpOffers;
    list.push(r.name);
  }
  memo = { version, value };
  return value;
}

/** Forget the memo (after a save in this instance). */
export function resetCategoryOverrides(): void {
  memo = null;
}
