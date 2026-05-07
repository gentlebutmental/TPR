#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: |
  Slice 1 — Article Publishing Workflow Foundation for "The Political Review"
  bilingual (NE/EN) news prototype. Introduce a service/repository layer,
  build a functional admin Article Manager with bilingual NE/EN editor,
  validation, preview, publish/unpublish per language. Persistence is
  prototype-only via localStorage (no real backend yet). Public pages
  must strictly respect translations.[lang].publishStatus === "published".

frontend:
  - task: "Service / Repository layer"
    implemented: true
    working: true
    file: "lib/services/articleService.js, lib/repositories/mockArticlesRepository.js, lib/repositories/articlesRepository.js, lib/repositories/seedArticles.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: true
          agent: "main"
          comment: "Introduced articlesRepository facade -> mockArticlesRepository (seed + localStorage overlay) -> articleService (validation, slug uniqueness, visibility rules, factories, subscription). lib/articles.js retained as compat shim. Subscription event 'tpr:articles-changed' fires on overlay write."

  - task: "Expanded seed (bilingual states + categories)"
    implemented: true
    working: true
    file: "lib/repositories/seedArticles.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: true
    status_history:
        - working: true
          agent: "main"
          comment: "8 seed articles covering National / International / Sports. Mixed states: NE+EN published, NE published / EN draft, NE published / EN missing, NE missing / EN published, full draft (both NE+EN draft, hidden publicly). Includes featured + breaking + draft as required."

  - task: "Public homepage uses service + overlay"
    implemented: true
    working: true
    file: "app/[lang]/page.js, components/site/HomeContent.js, lib/hooks/useArticleStore.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: true
          agent: "main"
          comment: "Homepage SSR seeds initial state then HomeContent (client) subscribes to articleService and overlays admin edits. Visibility strictly via hasPublishedTranslation. Verified 200 on /ne and /en."

  - task: "Public category pages use service + overlay"
    implemented: true
    working: true
    file: "app/[lang]/[category]/page.js, components/site/CategoryContent.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: true
          agent: "main"
          comment: "/ne/national, /ne/international, /ne/sports and EN equivalents render only published articles for the requested language. Verified via curl + screenshot."

  - task: "Article detail with admin-overlay fallback"
    implemented: true
    working: true
    file: "app/[lang]/articles/[slug]/page.js, components/site/ArticleResolver.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: true
          agent: "main"
          comment: "Server prerenders seed slugs; ArticleResolver (client) handles admin-created/edited slugs from localStorage. Honors visibility rule: published-only unless ?preview=1. Renders friendly 404 for missing/draft. SSR generateMetadata + generateStaticParams limited to seed for SEO correctness."

  - task: "Sitemap & hreflang strictly per-language published"
    implemented: true
    working: true
    file: "app/sitemap.js, lib/seo.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: true
          agent: "main"
          comment: "sitemap.xml verified to include /ne/articles/monsoon-bipad-tayari-pradesh-asaman (NE published) but exclude monsoon-preparedness-uneven (EN draft) and saff-tayari-* (NE+EN draft)."

  - task: "Admin gate (prototype password)"
    implemented: true
    working: true
    file: "components/admin/AdminGate.js, app/admin/layout.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: true
    status_history:
        - working: true
          agent: "main"
          comment: "Demo password 'admin123', sessionStorage flag, lock button. Admin layout sets metadata.robots = noindex, nofollow. /robots.txt continues to disallow /admin and /api."

  - task: "Admin Articles list (filters, search, status badges)"
    implemented: true
    working: true
    file: "app/admin/articles/page.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: true
          agent: "main"
          comment: "Functional list backed by articleService. Filters: category + NE status + EN status + free-text search across title/slug/author/id. Status badges, featured/breaking icons, View link to live URL of published translation, Edit link to /admin/articles/[id]/edit. 'Reset to seed' clears localStorage overlay and restores seed."

  - task: "Admin Article editor (NE/EN tabs, FB fields, validation)"
    implemented: true
    working: true
    file: "components/admin/ArticleForm.js, app/admin/articles/new/page.js, app/admin/articles/[id]/edit/page.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: true
          agent: "main"
          comment: "Bilingual editor: shared category/author/hero/tags/featured/breaking + per-language tabs with title/slug/excerpt/body/imageAlt/SEO fields/Facebook caption-hook-hashtags + per-language publishStatus select. Auto slug from title (until user overrides). Save runs full validation (slug uniqueness, required fields when publishing, body required when publishing, category check). Preview button persists & opens public URL with ?preview=1. Publish/Unpublish toggle per language with re-validation. Delete with confirm step."

  - task: "Admin dashboard refactor"
    implemented: true
    working: true
    file: "app/admin/page.js"
    stuck_count: 0
    priority: "low"
    needs_retesting: true
    status_history:
        - working: true
          agent: "main"
          comment: "Dashboard reads via service so counts (total, NE published, EN published, drafts) reflect overlay. Recently updated list links straight into /admin/articles/[id]/edit. Quick links + Coming-soon panel."

  - task: "Hydration-safe localized dates"
    implemented: true
    working: true
    file: "components/site/FormattedDate.js, components/site/ArticleCard.js, components/site/HomeContent.js, components/site/ArticleResolver.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: true
    status_history:
        - working: true
          agent: "main"
          comment: "Replaced inline toLocaleDateString with <FormattedDate/> client-only component. Eliminated React hydration warnings caused by Devanagari/Latin numeral differences between Node ICU (server) and the browser (client). Verified 0 console errors on /ne, /en and article detail."

backend:
  - task: "(none in slice 1)"
    implemented: false
    working: "NA"
    file: ""
    stuck_count: 0
    priority: "low"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Slice 1 is intentionally backend-less. FastAPI + MongoDB lands in a later slice; today persistence is localStorage only. /api/[[...path]]/route.js exists but is unused by Slice 1."

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 0
  run_ui: false

test_plan:
  current_focus:
    - "Service / Repository layer"
    - "Public homepage uses service + overlay"
    - "Public category pages use service + overlay"
    - "Article detail with admin-overlay fallback"
    - "Sitemap & hreflang strictly per-language published"
    - "Admin gate (prototype password)"
    - "Admin Articles list (filters, search, status badges)"
    - "Admin Article editor (NE/EN tabs, FB fields, validation)"
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

agent_communication:
    - agent: "main"
      message: |
        Slice 1 implemented end-to-end in the frontend. No real backend in this slice;
        persistence is the localStorage hybrid model the user signed off on:
          * Seed in /lib/repositories/seedArticles.js (8 articles, all categories,
            mixed bilingual publish states including a fully drafted article).
          * Mock repository merges seed with a localStorage overlay
            ("tpr_articles_overlay_v1"). Reset action exposed in /admin/articles.
          * Service layer enforces visibility (publishStatus === "published"),
            slug uniqueness per language, required fields when publishing.
        Public pages always use the service. Sitemap verified to exclude drafts.
        Admin is gated by a prototype password (admin123) — see test_credentials.md.
        Routes added: /admin/articles, /admin/articles/new, /admin/articles/[id]/edit.
        No backend testing applicable (no API in this slice). Frontend smoke:
        all routes return 200; 0 console errors after the FormattedDate fix.
