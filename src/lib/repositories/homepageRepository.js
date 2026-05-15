// =============================================================
// HOMEPAGE REPOSITORY (façade)
//
// Selects the active homepage config implementation. Currently
// the local mock; later swapped for a HTTP client against the
// FastAPI /api/admin/homepage-config endpoint.
// =============================================================

import { mockHomepageRepository } from "./mockHomepageRepository";

export const homepageRepository = mockHomepageRepository;
