package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000002_create_jobs_table", Run: createJobsTable},
	{Name: "0001_01_01_000003_create_system_settings_table", Run: createSystemSettingsTable},
	{Name: "0001_01_01_000004_create_roles_table", Run: createRolesTable},
	{Name: "0001_01_01_000005_seed_system_roles", Run: seedSystemRoles},
	{Name: "0001_01_01_000006_add_role_to_users_table", Run: addRoleToUsersTable},
	{Name: "0001_01_01_000007_add_theme_and_timezone_to_system_settings", Run: addThemeAndTimezoneToSystemSettings},
}
