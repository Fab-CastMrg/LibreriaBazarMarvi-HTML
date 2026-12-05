# Graph Report - LibreriaBazarMarvi-HTML  (2026-12-05)

## Corpus Check
- Corpus is ~17,491 words - fits in a single context window. You may not need a graph.

## Summary
- 158 nodes · 215 edges · 9 communities (7 shown, 2 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7

## God Nodes (most connected - your core abstractions)
1. `updateImagePreview()` - 7 edges
2. `renderList()` - 6 edges
3. `createProductCard()` - 6 edges
4. `renderResults()` - 6 edges
5. `selectProduct()` - 6 edges
6. `renderTicket()` - 6 edges
7. `applyTextScale()` - 5 edges
8. `resetImageSelection()` - 5 edges
9. `renderSearchResults()` - 5 edges
10. `renderProductInfo()` - 5 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (9 total, 2 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.10
Nodes (30): cancelButton, cancelEdit(), clearSearchButton, enableEditing(), escapeHTML(), fields, formatCurrency(), getProductImage() (+22 more)

### Community 1 - "Community 1"
Cohesion: 0.10
Nodes (26): addProduct(), announce(), announcer, cart, changeQuantity(), clearSearchButton, confirmSaleButton, escapeHTML() (+18 more)

### Community 2 - "Community 2"
Cohesion: 0.09
Nodes (24): acceptAlert, alertMessage, clearSearchButton, criticalProduct, currentStockInput, escapeHTML(), form, getProductImage() (+16 more)

### Community 3 - "Community 3"
Cohesion: 0.12
Nodes (19): categoryContainer, contactForm, countMessage, createProductCard(), emptyMessage, formatPrice(), getAvailability(), getProductImage() (+11 more)

### Community 4 - "Community 4"
Cohesion: 0.21
Nodes (11): applyColorPreference(), applyTextScale(), collectTextElements(), createElement(), createPanel(), optionStorageKey(), restoreOriginalFontSizes(), savePreference() (+3 more)

### Community 5 - "Community 5"
Cohesion: 0.18
Nodes (13): categoryButtons, escapeHTML(), getCategories(), getProductImage(), getStatus(), initialProducts, initialProductsByCode, nextCategories (+5 more)

### Community 6 - "Community 6"
Cohesion: 0.33
Nodes (3): MARVI_MODULES, MARVI_ROLES, MARVI_USERS

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.09659090909090909 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.10344827586206896 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.08620689655172414 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._