package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"

	"app/database/factories"
	userdomain "app/internal/user/domain"
	"app/tests"
)

func settingsPayload(overrides map[string]string) url.Values {
	values := url.Values{
		"system_name":     {"Acme Workspace"},
		"logo_url":        {"https://example.com/logo.png"},
		"color_primary":   {"#5D87FF"},
		"color_secondary": {"#2A3547"},
		"color_tertiary":  {"#FFAE1F"},
		"timezone":        {"Asia/Tokyo"},
	}
	for key, value := range overrides {
		values.Set(key, value)
	}
	return values
}

func TestSuperadminsCanManageSystemSettings(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User, func(user *userdomain.User) {
		user.Role = "superadmin"
	})

	client.ActingAs(&user).
		Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertProp("settings", nil)

	client.ActingAs(&user).
		Post("/system-settings", settingsPayload(nil)).
		AssertRedirect("/dashboard")

	client.AssertDatabaseCount("system_settings", 1)
	client.AssertDatabaseHas("system_settings", db.Values{
		"system_name":     "Acme Workspace",
		"logo_url":        "https://example.com/logo.png",
		"color_primary":   "#5D87FF",
		"color_secondary": "#2A3547",
		"color_tertiary":  "#FFAE1F",
		"timezone":        "Asia/Tokyo",
	})
	page := client.ActingAs(&user).Get("/dashboard").
		AssertInertia("Dashboard").
		AssertProp("settings.system_name", "Acme Workspace").
		AssertProp("settings.logo_url", "https://example.com/logo.png").
		AssertProp("settings.color_primary", "#5D87FF").
		AssertProp("settings.timezone", "Asia/Tokyo").
		AssertProp("system.system_name", "Acme Workspace").
		AssertProp("system.logo_url", "https://example.com/logo.png")
	settingsID := page.Prop[struct {
		ID int64 `json:"id"`
	}]("settings").ID

	client.ActingAs(&user).Put(fmt.Sprintf("/system-settings/%d", settingsID), settingsPayload(map[string]string{
		"system_name":    "Acme Admin",
		"logo_url":       "https://example.com/admin.png",
		"color_primary":  "#1155CC",
		"color_tertiary": "#F59E0B",
		"timezone":       "UTC",
	})).AssertRedirect("/dashboard")

	client.AssertDatabaseHas("system_settings", db.Values{
		"id":             settingsID,
		"system_name":    "Acme Admin",
		"logo_url":       "https://example.com/admin.png",
		"color_primary":  "#1155CC",
		"color_tertiary": "#F59E0B",
		"timezone":       "UTC",
	})

	client.ActingAs(&user).Delete(fmt.Sprintf("/system-settings/%d", settingsID)).
		AssertRedirect("/dashboard")
	client.AssertDatabaseEmpty("system_settings")
}

func TestSystemSettingsRequireAuthenticationAndValidInput(t *testing.T) {
	client := tests.New(t)

	client.Get("/dashboard").AssertRedirect("/login")
	client.Post("/system-settings", settingsPayload(nil)).AssertRedirect("/login")

	user := client.Create(factories.User, func(user *userdomain.User) {
		user.Role = "superadmin"
	})
	client.ActingAs(&user).
		Post("/system-settings", settingsPayload(map[string]string{
			"system_name":   "",
			"logo_url":      "not-a-url",
			"color_primary": "blue",
		})).
		AssertInvalid("system_name", "logo_url", "color_primary")
	client.AssertDatabaseEmpty("system_settings")

	client.ActingAs(&user).
		Post("/system-settings", settingsPayload(map[string]string{
			"timezone": "Not/AZone",
		})).
		AssertInvalid("timezone")
	client.AssertDatabaseEmpty("system_settings")
}

func TestOnlyOneSystemSettingsRecordCanBeCreated(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User, func(user *userdomain.User) {
		user.Role = "superadmin"
	})

	client.ActingAs(&user).
		Post("/system-settings", settingsPayload(map[string]string{
			"system_name": "Acme",
		})).
		AssertRedirect("/dashboard")

	client.ActingAs(&user).Post("/system-settings", settingsPayload(map[string]string{
		"system_name": "Another",
		"logo_url":    "https://example.com/another.png",
	})).AssertInvalid("system_name")

	client.AssertDatabaseCount("system_settings", 1)
}
