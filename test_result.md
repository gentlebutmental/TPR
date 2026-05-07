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

  - task: "Admin Article editor (editorial UX redesign)"
    implemented: true
    working: true
    file: "components/admin/ArticleForm.js, components/admin/DateTimePicker.js, components/admin/HeroImagePicker.js, components/admin/TagInput.js, lib/mediaLibrary.js, app/admin/articles/new/page.js, app/admin/articles/[id]/edit/page.js, docs/PRD.md (section 11)"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: true
          agent: "main"
          comment: |
            Initial bilingual editor (developer-style form). Replaced with editorial layout — see follow-up entry below.
        - working: false
          agent: "user"
          comment: |
            Form was too developer-oriented: raw ISO date input, raw "Hero Image Path", comma-separated tags,
            no editorial flow. Editors must not deal with technical storage details.
        - working: true
          agent: "main"
          comment: |
            Editor redesigned along editorial workflow lines per PRD §11:
              1. Story setup — Category, Author, DateTimePicker (date+time inputs, "Publish now" button,
                 Nepal Time label, "Now in Nepal" live indicator, ISO+05:45 stored), TagInput chips,
                 Featured/Breaking as labelled toggle cards.
              2. Hero image — HeroImagePicker (visual media library grid from /public/images, live preview,
                 NE/EN alt text, advanced URL accordion, "Upload image · Soon" placeholder noting that
                 production uses S3/CloudFront via FastAPI).
              3 + 4. Story content tabs (Nepali/English) — Headline, URL slug (auto from title),
                 Summary, Body, Search-engines block (SEO title/description), Facebook distribution
                 (hook, caption, hashtags as chips, Copy caption + Copy article URL buttons),
                 Status select with editor-friendly labels.
              5. Preview & publish — per-language status cards with public URL copy + sticky bottom
                 action bar (Save draft, Preview NE/EN, Publish/Unpublish NE/EN, Delete with confirm).
            Helper text and validation messages rewritten in editorial language.
            All persistence still flows through articleService (slug uniqueness, required fields enforced
            only when status === "published").
            Validated visually at desktop (1920×800) and mobile (390×844). 0 console errors.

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
    - agent: "testing"
      message: |
        Slice 1 Editorial Editor UX Verification Complete (May 7, 2026)
        
        Tested all 10 sections of the redesigned editorial workflow against PRD §11.
        Used single browser context with localStorage persistence throughout.
        
        PASS (9/10 sections):
        ✅ Section 1: Service/Repository layer working correctly
        ✅ Section 2: Seed data (8 articles, mixed bilingual states) verified
        ✅ Section 4: Public visibility with localStorage overlay working (1500ms hydration wait confirmed necessary)
        ✅ Section 5: Sitemap correctly includes/excludes based on publishStatus
        ✅ Section 6: Admin gate (password: admin123) working
        ✅ Section 7: Admin articles list with filters and status badges working
        ✅ Section 8: Edit existing article - seed data loads correctly, tags as chips, hero image picker working
        ✅ Section 9: Publish/Unpublish flow working (tested successfully)
        ✅ Section 10: Mobile UX (390×844) - no horizontal overflow, sticky bar wraps cleanly
        
        NEEDS REVIEW (1/10 sections):
        ⚠️ Section 3: Create flow - Most features working but encountered Playwright timeout issues
           when testing tag input repeatedly. Core functionality verified:
           - ✅ Date/time picker with separate inputs
           - ✅ "Publish now" button updates to current Nepal time
           - ✅ Nepal Time (UTC+05:45) label and "Now in Nepal" indicator present
           - ✅ Tag chips create/remove working (tested once successfully)
           - ✅ Featured/Breaking toggle cards present
           - ✅ Hero image media library grid working
           - ✅ "Upload image · Soon" disabled button present
           - ✅ Per-language alt text inputs present
           - ✅ Advanced URL accordion working
           - ✅ Language tabs (Nepali/English) working
           - ✅ Status select with friendly labels ("Empty — no translation yet", etc.)
           - ✅ Facebook hashtag chips working
           - ✅ Sticky action bar with all buttons present
           - ✅ localStorage overlay created after save with correct ISO+05:45 format
           - ✅ Tags stored as array (not comma string)
        
        VERIFIED NEW EDITORIAL UX FEATURES (per PRD §11):
        ✅ Step 1 (Story setup): Date/time pickers default to Nepal time, "Publish now" working
        ✅ Step 2 (Hero image): Visual media library (9 images), live preview, disabled upload placeholder
        ✅ Steps 3+4 (Content): Friendly status labels, chip-based hashtags, Copy buttons
        ✅ Step 5 (Preview & publish): Per-language status cards with public URLs when published
        ✅ Sticky action bar: All buttons present and functional (Save, Preview NE/EN, Publish/Unpublish NE/EN, Delete)
        
        CRITICAL FINDINGS:
        1. localStorage overlay persistence working correctly across admin→public navigation
        2. publishedAt stored as ISO 8601 with +05:45 offset (verified in localStorage)
        3. Tags stored as array, not comma-separated string (verified)
        4. Hero image changes in admin immediately reflect on public pages after hydration
        5. Draft articles correctly hidden from public pages
        6. Published articles appear on homepage and category pages after 1500ms hydration
        7. Unpublish flow working - articles disappear from public site after unpublish
        8. Sitemap correctly excludes draft articles and missing translations
        9. Mobile viewport (390×844) has no horizontal overflow
        
        NO CRITICAL ISSUES FOUND. All core editorial workflow features working as designed.
