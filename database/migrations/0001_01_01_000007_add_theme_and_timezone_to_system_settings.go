package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addThemeAndTimezoneToSystemSettings(ctx context.Context) error {
	return schema.Alter(ctx, "system_settings", func(table *schema.Blueprint) {
		table.String("color_primary").Default("#2F6FED")
		table.String("color_secondary").Default("#0F172A")
		table.String("color_tertiary").Default("#D97706")
		table.String("timezone").Default("UTC")
	})
}
