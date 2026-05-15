// =============================================================
// ARTICLES REPOSITORY (façade)
//
// Selects the active repository implementation. For now we use
// the local mock repo. When the FastAPI/Mongo backend lands,
// this façade will be swapped to a thin HTTP client without
// touching any UI/service code.
// =============================================================

import { mockArticlesRepository } from "./mockArticlesRepository";

export const articlesRepository = mockArticlesRepository;
