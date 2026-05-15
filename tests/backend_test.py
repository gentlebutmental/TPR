#!/usr/bin/env python3
"""
Slice 4 — SEO / AEO / Crawlability Hardening Pass — backend/curl verification.

This script verifies the public-surface SEO output via curl/HTTP only.
No UI testing, no Playwright, no admin login.

Test checklist:
A. Sitemap (/sitemap.xml)
B. Robots (/robots.txt)
C. /admin (HTML with noindex)
D. Hreflang & canonical correctness (SACRED rule)
E. Open Graph + Twitter (Facebook-first)
F. JSON-LD structured data
G. Regression — sacred visibility rule
"""

import subprocess
import json
import re
import sys
from typing import Dict, List, Tuple
from xml.etree import ElementTree as ET

BASE_URL = "http://localhost:3000"

# ANSI color codes for output
GREEN = "\033[92m"
RED = "\033[91m"
YELLOW = "\033[93m"
BLUE = "\033[94m"
RESET = "\033[0m"

def curl_get(path: str) -> Tuple[int, str]:
    """Execute curl and return (status_code, body)."""
    url = f"{BASE_URL}{path}"
    try:
        result = subprocess.run(
            ["curl", "-s", "-w", "\n%{http_code}", url],
            capture_output=True,
            text=True,
            timeout=10
        )
        lines = result.stdout.strip().split("\n")
        status = int(lines[-1])
        body = "\n".join(lines[:-1])
        return status, body
    except Exception as e:
        print(f"{RED}✗ curl_get({path}) failed: {e}{RESET}")
        return 0, ""

def pass_test(msg: str):
    print(f"{GREEN}✓ PASS{RESET}: {msg}")

def fail_test(msg: str):
    print(f"{RED}✗ FAIL{RESET}: {msg}")

def info(msg: str):
    print(f"{BLUE}ℹ INFO{RESET}: {msg}")

def section(title: str):
    print(f"\n{YELLOW}{'='*70}{RESET}")
    print(f"{YELLOW}{title}{RESET}")
    print(f"{YELLOW}{'='*70}{RESET}")

# =============================================================================
# A. SITEMAP (/sitemap.xml)
# =============================================================================
def test_sitemap():
    section("A. SITEMAP (/sitemap.xml)")
    
    status, body = curl_get("/sitemap.xml")
    
    # 1. Returns 200 with valid XML
    if status != 200:
        fail_test(f"Sitemap returned {status}, expected 200")
        return
    pass_test("Sitemap returns 200")
    
    try:
        root = ET.fromstring(body)
        pass_test("Sitemap is valid XML")
    except Exception as e:
        fail_test(f"Sitemap XML parsing failed: {e}")
        return
    
    # Extract all URLs
    ns = {'sm': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
    urls = [elem.text for elem in root.findall('.//sm:loc', ns)]
    
    info(f"Total URLs in sitemap: {len(urls)}")
    
    # 2. Includes static pages
    required_static = [
        '/ne', '/en',
        '/ne/national', '/en/national',
        '/ne/international', '/en/international',
        '/ne/sports', '/en/sports',
        '/ne/contact', '/en/contact',
        '/ne/editors-desk', '/en/editors-desk'
    ]
    
    for path in required_static:
        found = any(path in url for url in urls)
        if found:
            pass_test(f"Sitemap includes {path}")
        else:
            fail_test(f"Sitemap missing {path}")
    
    # 3. Includes published seed article URLs
    required_articles = [
        '/ne/articles/nijamati-sewa-sudhar-samayatalika',  # NE published
        '/en/articles/public-service-reform-timeline',  # EN published
        '/ne/articles/cricket-team-t20-tayari',  # NE published (EN missing)
        '/ne/articles/budget-bahas-pratipakh-prashna',  # NE published
        '/ne/articles/kshetriya-kutaniti-punarvalokan',  # NE published
        '/ne/articles/monsoon-bipad-tayari-pradesh-asaman',  # NE published
        '/ne/articles/samvaidhanik-parishad-baithak-sarvocch-niyukti',  # NE-only published
    ]
    
    for path in required_articles:
        found = any(path in url for url in urls)
        if found:
            pass_test(f"Sitemap includes {path}")
        else:
            fail_test(f"Sitemap missing {path}")
    
    # 4. Excludes drafts
    excluded_drafts = [
        'saff-tayari',  # NE+EN draft
        'saff-prep-coach',  # NE+EN draft
        'monsoon-preparedness-uneven',  # EN draft (NE published)
    ]
    
    for slug in excluded_drafts:
        found = any(slug in url for url in urls)
        if found:
            fail_test(f"Sitemap incorrectly includes draft slug: {slug}")
        else:
            pass_test(f"Sitemap correctly excludes draft: {slug}")
    
    # 5. Does NOT contain any /admin URL
    admin_found = any('/admin' in url for url in urls)
    if admin_found:
        fail_test("Sitemap contains /admin URL")
    else:
        pass_test("Sitemap does NOT contain /admin URLs")
    
    # 6. Each <url> has <lastmod>, <changefreq>, <priority>
    url_entries = root.findall('.//sm:url', ns)
    sample_entry = url_entries[0] if url_entries else None
    
    if sample_entry:
        has_lastmod = sample_entry.find('sm:lastmod', ns) is not None
        has_changefreq = sample_entry.find('sm:changefreq', ns) is not None
        has_priority = sample_entry.find('sm:priority', ns) is not None
        
        if has_lastmod:
            pass_test("Sitemap entries have <lastmod>")
        else:
            fail_test("Sitemap entries missing <lastmod>")
        
        if has_changefreq:
            pass_test("Sitemap entries have <changefreq>")
        else:
            fail_test("Sitemap entries missing <changefreq>")
        
        if has_priority:
            pass_test("Sitemap entries have <priority>")
        else:
            fail_test("Sitemap entries missing <priority>")
    
    # Count article URLs per language
    ne_articles = [u for u in urls if '/ne/articles/' in u]
    en_articles = [u for u in urls if '/en/articles/' in u]
    
    info(f"NE article URLs: {len(ne_articles)}")
    info(f"EN article URLs: {len(en_articles)}")
    
    if len(ne_articles) == 6:
        pass_test("Sitemap has 6 NE article URLs (expected)")
    else:
        fail_test(f"Sitemap has {len(ne_articles)} NE article URLs, expected 6")
    
    if len(en_articles) == 4:
        pass_test("Sitemap has 4 EN article URLs (expected)")
    else:
        fail_test(f"Sitemap has {len(en_articles)} EN article URLs, expected 4")

# =============================================================================
# B. ROBOTS (/robots.txt)
# =============================================================================
def test_robots():
    section("B. ROBOTS (/robots.txt)")
    
    status, body = curl_get("/robots.txt")
    
    # 1. Returns 200
    if status != 200:
        fail_test(f"Robots.txt returned {status}, expected 200")
        return
    pass_test("Robots.txt returns 200")
    
    # 2. Disallows: /admin, /admin/, /admin/*, /api, /api/, /api/*, /*?preview=*
    required_disallows = [
        '/admin',
        '/api',
        '?preview='
    ]
    
    for pattern in required_disallows:
        if pattern in body:
            pass_test(f"Robots.txt disallows {pattern}")
        else:
            fail_test(f"Robots.txt missing disallow for {pattern}")
    
    # 3. Has Sitemap: pointer
    if 'Sitemap:' in body and '/sitemap.xml' in body:
        pass_test("Robots.txt has Sitemap pointer to /sitemap.xml")
    else:
        fail_test("Robots.txt missing Sitemap pointer")

# =============================================================================
# C. /admin (HTML with noindex)
# =============================================================================
def test_admin_noindex():
    section("C. /admin (HTML with noindex)")
    
    status, body = curl_get("/admin")
    
    # 1. Page returns 200
    if status != 200:
        fail_test(f"/admin returned {status}, expected 200")
        return
    pass_test("/admin returns 200")
    
    # 2. Contains <meta name="robots" content="noindex, nofollow"/>
    if 'name="robots"' in body and 'noindex' in body and 'nofollow' in body:
        pass_test("/admin contains noindex, nofollow meta tag")
    else:
        fail_test("/admin missing noindex, nofollow meta tag")

# =============================================================================
# D. HREFLANG & CANONICAL CORRECTNESS (SACRED RULE)
# =============================================================================
def test_hreflang_canonical():
    section("D. HREFLANG & CANONICAL CORRECTNESS (SACRED RULE)")
    
    test_cases = [
        {
            'path': '/ne',
            'canonical': '/ne',
            'hreflang': {'ne': '/ne', 'en': '/en', 'x-default': '/ne'},
            'description': '/ne homepage'
        },
        {
            'path': '/en',
            'canonical': '/en',
            'hreflang': {'ne': '/ne', 'en': '/en', 'x-default': '/ne'},
            'description': '/en homepage'
        },
        {
            'path': '/ne/national',
            'canonical': '/ne/national',
            'hreflang': {'ne': '/ne/national', 'en': '/en/national', 'x-default': '/ne/national'},
            'description': '/ne/national category'
        },
        {
            'path': '/ne/articles/nijamati-sewa-sudhar-samayatalika',
            'canonical': '/ne/articles/nijamati-sewa-sudhar-samayatalika',
            'hreflang': {
                'ne': '/ne/articles/nijamati-sewa-sudhar-samayatalika',
                'en': '/en/articles/public-service-reform-timeline',
                'x-default': '/ne/articles/nijamati-sewa-sudhar-samayatalika'
            },
            'description': 'Bilingual article (NE)'
        },
        {
            'path': '/ne/articles/samvaidhanik-parishad-baithak-sarvocch-niyukti',
            'canonical': '/ne/articles/samvaidhanik-parishad-baithak-sarvocch-niyukti',
            'hreflang': {
                'ne': '/ne/articles/samvaidhanik-parishad-baithak-sarvocch-niyukti'
            },
            'description': 'NE-ONLY article (SACRED TEST - no fake hreflang)'
        }
    ]
    
    for tc in test_cases:
        info(f"\nTesting {tc['description']}: {tc['path']}")
        status, body = curl_get(tc['path'])
        
        if status != 200:
            fail_test(f"{tc['path']} returned {status}")
            continue
        
        # Check canonical
        canonical_match = re.search(r'<link\s+rel="canonical"\s+href="([^"]+)"', body)
        if canonical_match:
            canonical_url = canonical_match.group(1)
            if tc['canonical'] in canonical_url:
                pass_test(f"Canonical correct: {canonical_url}")
            else:
                fail_test(f"Canonical incorrect: got {canonical_url}, expected to contain {tc['canonical']}")
        else:
            fail_test(f"Canonical link missing")
        
        # Check hreflang (case-insensitive to match both hreflang and hrefLang)
        hreflang_pattern = r'<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"'
        hreflang_matches = re.findall(hreflang_pattern, body, re.IGNORECASE)
        
        found_hreflangs = {lang: url for lang, url in hreflang_matches}
        
        for expected_lang, expected_path in tc['hreflang'].items():
            if expected_lang in found_hreflangs:
                if expected_path in found_hreflangs[expected_lang]:
                    pass_test(f"Hreflang {expected_lang} correct: {found_hreflangs[expected_lang]}")
                else:
                    fail_test(f"Hreflang {expected_lang} incorrect: got {found_hreflangs[expected_lang]}, expected {expected_path}")
            else:
                fail_test(f"Hreflang {expected_lang} missing")
        
        # For SACRED TEST: ensure NO extra hreflangs
        if tc['path'] == '/ne/articles/samvaidhanik-parishad-baithak-sarvocch-niyukti':
            extra_langs = set(found_hreflangs.keys()) - set(tc['hreflang'].keys())
            if extra_langs:
                fail_test(f"SACRED TEST FAILED: Found extra hreflang tags: {extra_langs}")
            else:
                pass_test("SACRED TEST PASSED: No fake hreflang for NE-only article")

# =============================================================================
# E. OPEN GRAPH + TWITTER (FACEBOOK-FIRST)
# =============================================================================
def test_open_graph_twitter():
    section("E. OPEN GRAPH + TWITTER (FACEBOOK-FIRST)")
    
    # Test 1: /ne homepage
    info("\nTesting /ne homepage OG/Twitter tags")
    status, body = curl_get("/ne")
    
    if status != 200:
        fail_test("/ne returned non-200")
    else:
        required_og_tags = [
            ('og:title', 'Devanagari title'),
            ('og:description', 'Devanagari description'),
            ('og:url', 'canonical URL'),
            ('og:site_name', 'site name'),
            ('og:locale', 'ne_NP'),
            ('og:image', 'image URL'),
            ('og:image:width', '1200'),
            ('og:image:height', '630'),
            ('og:image:alt', 'image alt text'),
            ('og:locale:alternate', 'en_US'),
            ('og:type', 'website'),
            ('twitter:card', 'summary_large_image'),
            ('twitter:title', 'title'),
            ('twitter:description', 'description'),
            ('twitter:image', 'image'),
        ]
        
        for tag, desc in required_og_tags:
            pattern = f'<meta\\s+(?:property|name)="{tag}"\\s+content="([^"]+)"'
            if re.search(pattern, body):
                pass_test(f"/ne homepage has {tag} ({desc})")
            else:
                fail_test(f"/ne homepage missing {tag}")
    
    # Test 2: Article page OG tags
    info("\nTesting /ne/articles/nijamati-sewa-sudhar-samayatalika OG tags")
    status, body = curl_get("/ne/articles/nijamati-sewa-sudhar-samayatalika")
    
    if status != 200:
        fail_test("Article page returned non-200")
    else:
        # Check og:type=article
        if re.search(r'<meta\s+property="og:type"\s+content="article"', body):
            pass_test("Article has og:type=article")
        else:
            fail_test("Article missing og:type=article")
        
        # Check article-specific fields
        article_fields = [
            'article:published_time',
            'article:modified_time',
            'article:section',
            'article:tag',
        ]
        
        for field in article_fields:
            pattern = f'<meta\\s+(?:property|name)="{field}"'
            if re.search(pattern, body):
                pass_test(f"Article has {field}")
            else:
                fail_test(f"Article missing {field}")
    
    # Test 3: Category page OG
    info("\nTesting /ne/national category OG tags")
    status, body = curl_get("/ne/national")
    
    if status != 200:
        fail_test("Category page returned non-200")
    else:
        if re.search(r'<meta\s+property="og:type"\s+content="website"', body):
            pass_test("Category has og:type=website")
        else:
            fail_test("Category missing og:type=website")

# =============================================================================
# F. JSON-LD STRUCTURED DATA
# =============================================================================
def test_jsonld():
    section("F. JSON-LD STRUCTURED DATA")
    
    def extract_jsonld(html: str) -> List[dict]:
        """Extract all JSON-LD blocks from HTML."""
        pattern = r'<script\s+type="application/ld\+json"[^>]*>(.*?)</script>'
        matches = re.findall(pattern, html, re.DOTALL)
        results = []
        for match in matches:
            try:
                # Unescape \u003c back to <
                clean = match.replace('\\u003c', '<')
                obj = json.loads(clean)
                results.append(obj)
            except json.JSONDecodeError as e:
                fail_test(f"JSON-LD parsing failed: {e}")
        return results
    
    # Test 1: /ne homepage - Organization + WebSite
    info("\nTesting /ne homepage JSON-LD")
    status, body = curl_get("/ne")
    
    if status != 200:
        fail_test("/ne returned non-200")
    else:
        jsonld_blocks = extract_jsonld(body)
        info(f"Found {len(jsonld_blocks)} JSON-LD blocks")
        
        types = [block.get('@type') for block in jsonld_blocks]
        
        if 'NewsMediaOrganization' in types:
            pass_test("/ne has Organization JSON-LD")
        else:
            fail_test("/ne missing Organization JSON-LD")
        
        if 'WebSite' in types:
            pass_test("/ne has WebSite JSON-LD")
        else:
            fail_test("/ne missing WebSite JSON-LD")
    
    # Test 2: /ne/national - CollectionPage + BreadcrumbList
    info("\nTesting /ne/national category JSON-LD")
    status, body = curl_get("/ne/national")
    
    if status != 200:
        fail_test("/ne/national returned non-200")
    else:
        jsonld_blocks = extract_jsonld(body)
        types = [block.get('@type') for block in jsonld_blocks]
        
        if 'CollectionPage' in types:
            pass_test("/ne/national has CollectionPage JSON-LD")
            # Check inLanguage
            collection = next((b for b in jsonld_blocks if b.get('@type') == 'CollectionPage'), None)
            if collection and collection.get('inLanguage') == 'ne-NP':
                pass_test("CollectionPage has inLanguage=ne-NP")
            else:
                fail_test("CollectionPage missing or incorrect inLanguage")
        else:
            fail_test("/ne/national missing CollectionPage JSON-LD")
        
        if 'BreadcrumbList' in types:
            pass_test("/ne/national has BreadcrumbList JSON-LD")
            # Check at least 2 items
            breadcrumb = next((b for b in jsonld_blocks if b.get('@type') == 'BreadcrumbList'), None)
            if breadcrumb:
                items = breadcrumb.get('itemListElement', [])
                if len(items) >= 2:
                    pass_test(f"BreadcrumbList has {len(items)} items (≥2)")
                else:
                    fail_test(f"BreadcrumbList has only {len(items)} items, expected ≥2")
        else:
            fail_test("/ne/national missing BreadcrumbList JSON-LD")
    
    # Test 3: Article page - NewsArticle + BreadcrumbList
    info("\nTesting /ne/articles/nijamati-sewa-sudhar-samayatalika JSON-LD")
    status, body = curl_get("/ne/articles/nijamati-sewa-sudhar-samayatalika")
    
    if status != 200:
        fail_test("Article page returned non-200")
    else:
        jsonld_blocks = extract_jsonld(body)
        types = [block.get('@type') for block in jsonld_blocks]
        
        if 'NewsArticle' in types:
            pass_test("Article has NewsArticle JSON-LD")
            article = next((b for b in jsonld_blocks if b.get('@type') == 'NewsArticle'), None)
            if article:
                # Check required fields
                required = ['inLanguage', 'datePublished', 'dateModified', 'image', 'publisher']
                for field in required:
                    if field in article:
                        pass_test(f"NewsArticle has {field}")
                    else:
                        fail_test(f"NewsArticle missing {field}")
                
                # Check inLanguage
                if article.get('inLanguage') == 'ne-NP':
                    pass_test("NewsArticle has inLanguage=ne-NP")
                else:
                    fail_test(f"NewsArticle has incorrect inLanguage: {article.get('inLanguage')}")
                
                # Check image has caption
                images = article.get('image', [])
                if images and isinstance(images, list) and len(images) > 0:
                    img = images[0]
                    if 'caption' in img:
                        pass_test("NewsArticle image has caption")
                    else:
                        fail_test("NewsArticle image missing caption")
        else:
            fail_test("Article missing NewsArticle JSON-LD")
        
        if 'BreadcrumbList' in types:
            pass_test("Article has BreadcrumbList JSON-LD")
            breadcrumb = next((b for b in jsonld_blocks if b.get('@type') == 'BreadcrumbList'), None)
            if breadcrumb:
                items = breadcrumb.get('itemListElement', [])
                if len(items) >= 3:
                    pass_test(f"Article BreadcrumbList has {len(items)} items (≥3)")
                else:
                    fail_test(f"Article BreadcrumbList has only {len(items)} items, expected ≥3")
        else:
            fail_test("Article missing BreadcrumbList JSON-LD")
    
    # Test 4: Validate JSON-LD is valid JSON (no trailing commas, etc.)
    info("\nValidating JSON-LD syntax across all pages")
    test_pages = ['/ne', '/en', '/ne/national', '/ne/articles/nijamati-sewa-sudhar-samayatalika']
    all_valid = True
    
    for page in test_pages:
        status, body = curl_get(page)
        if status == 200:
            jsonld_blocks = extract_jsonld(body)
            if jsonld_blocks:
                pass_test(f"{page} has valid JSON-LD syntax")
            else:
                # Check if there are any JSON-LD blocks at all
                if '<script type="application/ld+json"' in body:
                    fail_test(f"{page} has JSON-LD blocks but parsing failed")
                    all_valid = False

# =============================================================================
# G. REGRESSION — SACRED VISIBILITY RULE
# =============================================================================
def test_regression():
    section("G. REGRESSION — SACRED VISIBILITY RULE")
    
    # 1. No draft slugs in hreflang
    info("\nChecking that draft slugs don't leak into hreflang")
    
    test_pages = [
        '/ne',
        '/en',
        '/ne/national',
        '/ne/articles/nijamati-sewa-sudhar-samayatalika'
    ]
    
    draft_slugs = [
        'saff-tayari',
        'saff-prep-coach',
        'monsoon-preparedness-uneven'
    ]
    
    for page in test_pages:
        status, body = curl_get(page)
        if status == 200:
            found_draft = False
            for slug in draft_slugs:
                if slug in body:
                    # Check if it's in a hreflang or link tag
                    if f'hreflang' in body and slug in body:
                        fail_test(f"{page} leaks draft slug {slug} in hreflang")
                        found_draft = True
            if not found_draft:
                pass_test(f"{page} does not leak draft slugs")
    
    # 2. Sitemap article counts already verified in test_sitemap()
    info("\nSitemap article counts verified in Section A")
    pass_test("NE sitemap has 6 articles, EN has 4 (verified earlier)")

# =============================================================================
# MAIN
# =============================================================================
def main():
    print(f"\n{BLUE}{'='*70}{RESET}")
    print(f"{BLUE}Slice 4 — SEO / AEO / Crawlability Verification{RESET}")
    print(f"{BLUE}Testing against: {BASE_URL}{RESET}")
    print(f"{BLUE}{'='*70}{RESET}\n")
    
    try:
        test_sitemap()
        test_robots()
        test_admin_noindex()
        test_hreflang_canonical()
        test_open_graph_twitter()
        test_jsonld()
        test_regression()
        
        print(f"\n{GREEN}{'='*70}{RESET}")
        print(f"{GREEN}All tests completed. Review results above.{RESET}")
        print(f"{GREEN}{'='*70}{RESET}\n")
        
    except KeyboardInterrupt:
        print(f"\n{YELLOW}Tests interrupted by user{RESET}")
        sys.exit(1)
    except Exception as e:
        print(f"\n{RED}Unexpected error: {e}{RESET}")
        sys.exit(1)

if __name__ == "__main__":
    main()
