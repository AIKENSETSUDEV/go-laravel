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
		Post("/system-settings", url.Values{
			"system_name": {"Acme Workspace"},
			"logo_url":    {"https://example.com/logo.png"},
		}).
		AssertRedirect("/dashboard")

	client.AssertDatabaseCount("system_settings", 1)
	client.AssertDatabaseHas("system_settings", db.Values{
		"system_name": "Acme Workspace",
		"logo_url":    "https://example.com/logo.png",
	})
	page := client.ActingAs(&user).Get("/dashboard").
		AssertInertia("Dashboard").
		AssertProp("settings.system_name", "Acme Workspace").
		AssertProp("settings.logo_url", "https://example.com/logo.png")
	settingsID := page.Prop[struct {
		ID int64 `json:"id"`
	}]("settings").ID

	client.ActingAs(&user).Put(fmt.Sprintf("/system-settings/%d", settingsID), url.Values{
		"system_name": {"Acme Admin"},
		"logo_url":    {"https://example.com/admin.png"},
	}).AssertRedirect("/dashboard")

	client.AssertDatabaseHas("system_settings", db.Values{
		"id":          settingsID,
		"system_name": "Acme Admin",
		"logo_url":    "https://example.com/admin.png",
	})

	client.ActingAs(&user).Delete(fmt.Sprintf("/system-settings/%d", settingsID)).
		AssertRedirect("/dashboard")
	client.AssertDatabaseEmpty("system_settings")
}

func TestSystemSettingsRequireAuthenticationAndValidInput(t *testing.T) {
	client := tests.New(t)

	client.Get("/dashboard").AssertRedirect("/login")
	client.Post("/system-settings", url.Values{
		"system_name": {"Acme"},
		"logo_url":    {"https://example.com/logo.png"},
	}).AssertRedirect("/login")

	user := client.Create(factories.User, func(user *userdomain.User) {
		user.Role = "superadmin"
	})
	client.ActingAs(&user).
		Post("/system-settings", url.Values{
			"system_name": {""},
			"logo_url":    {"not-a-url"},
		}).
		AssertInvalid("system_name", "logo_url")
	client.AssertDatabaseEmpty("system_settings")
}

func TestOnlyOneSystemSettingsRecordCanBeCreated(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User, func(user *userdomain.User) {
		user.Role = "superadmin"
	})

	client.ActingAs(&user).
		Post("/system-settings", url.Values{
			"system_name": {"Acme"},
			"logo_url":    {"https://example.com/logo.png"},
		}).
		AssertRedirect("/dashboard")

	client.ActingAs(&user).Post("/system-settings", url.Values{
		"system_name": {"Another"},
		"logo_url":    {"https://example.com/another.png"},
	}).AssertInvalid("system_name")

	client.AssertDatabaseCount("system_settings", 1)
}
