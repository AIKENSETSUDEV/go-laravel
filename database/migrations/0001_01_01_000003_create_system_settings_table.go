package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createSystemSettingsTable(ctx context.Context) error {
	return schema.Create(ctx, "system_settings", func(table *schema.Blueprint) {
		table.ID()
		table.String("setting_key").Unique()
		table.String("system_name")
		table.String("logo_url")
		table.Timestamps()
	})
}
