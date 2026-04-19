[x] 1. Install the required packages
[x] 2. Restart the workflow to see if the project is working
[x] 3. Verify the project is working using the feedback tool
[x] 4. Inform user the import is completed and they can start building, mark the import as completed using the complete_project_import tool
[x] 5. Connect Supabase (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY secrets configured)
[x] 6. Build backend API - schema (batches + temperature_logs tables with blockchain-like hashes)
[x] 7. POST /api/batch - create batch with initial temperature and compliance check
[x] 8. POST /api/batch/:id/temperature - add temperature, set Non-Compliant permanently if > 6°C
[x] 9. GET /api/batch/:id - return batch + full temperature history
[x] 10. Verify all endpoints tested and working with correct business rules