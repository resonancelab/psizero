# Development Tools and Legacy Tests

This directory contains development tools and legacy test files that were moved from the project root during cleanup.

## Legacy Tests Directory

The `legacy-tests/` subdirectory contains historical test files that were used during development but are no longer part of the main testing suite:

### API Testing Scripts
- `test-comprehensive-100.cjs` - Comprehensive API functionality test suite
- `test-endpoints.cjs` - Basic endpoint connectivity testing
- `test-hqe-performance.cjs` - HQE service performance testing
- `debug-api-responses.cjs` - API response debugging utility
- `test-backend-delta.cjs` - RNET delta operation testing

### Quantum Communication Tests  
- `quantum-comm-test.cjs` - Original quantum communication test implementation
- `test-quantum-flow.cjs` - End-to-end quantum flow testing
- `test-entanglement-fix.js` - Entanglement mechanism testing
- `test-hqe-debug.cjs` - HQE debugging utilities
- `test-hqe-detailed.cjs` - Detailed HQE analysis
- `test-version-sync.cjs` - Version synchronization testing

### Analysis Documents
- `user-discovery-analysis.md` - Analysis of user discovery mechanisms

## Notes

These files were preserved for historical reference and potential future use. Most contain valuable test patterns and debugging approaches that may be useful for understanding the system evolution.

The current production testing suite is located in:
- `api/tests/` - Server-side Go tests
- `cli/` - Client-side test files (where applicable)

For current development, prefer using the organized test suites over these legacy files.