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

func TestSuperadminsCanManageRolesAndAssignThemToUsers(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(user *userdomain.User) {
		user.Role = "superadmin"
	})
	target := client.Create(factories.User)

	client.ActingAs(&admin).
		Post("/admin/roles", url.Values{
			"name":        {"Editor"},
			"slug":        {"editor"},
			"description": {"Can edit content"},
		}).
		AssertRedirect("/admin/roles")
	client.AssertDatabaseHas("roles", db.Values{"slug": "editor", "is_system": false})

	client.ActingAs(&admin).
		Get("/admin/roles").
		AssertOK().
		AssertInertia("Admin/Roles")
	usersPage := client.ActingAs(&admin).
		Get("/admin/users").
		AssertOK().
		AssertInertia("Admin/Users")
	usersPage.AssertProp("users.total", 2)

	client.ActingAs(&admin).
		Put(fmt.Sprintf("/admin/users/%d/role", target.ID), url.Values{"role": {"editor"}}).
		AssertRedirect("/admin/users")
	client.AssertDatabaseHas("users", db.Values{"id": target.ID, "role": "editor"})

	roleID, err := db.Table("roles").WhereEq("slug", "editor").Value[int64](client.Context(), "id")
	if err != nil {
		t.Fatal(err)
	}
	client.ActingAs(&admin).
		Delete(fmt.Sprintf("/admin/roles/%d", roleID)).
		AssertInvalid("role")

	client.ActingAs(&admin).
		Put(fmt.Sprintf("/admin/users/%d/role", target.ID), url.Values{"role": {"user"}}).
		AssertRedirect("/admin/users")
	client.AssertDatabaseHas("users", db.Values{"id": target.ID, "role": "user"})

	client.ActingAs(&admin).
		Delete(fmt.Sprintf("/admin/roles/%d", roleID)).
		AssertRedirect("/admin/roles")
	client.AssertDatabaseMissing("roles", db.Values{"id": roleID})

	client.ActingAs(&admin).
		Delete(fmt.Sprintf("/admin/users/%d", target.ID)).
		AssertRedirect("/admin/users")
	client.AssertDatabaseMissing("users", db.Values{"id": target.ID})
}

func TestSuperadminsCanSearchAndFilterUsers(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(user *userdomain.User) {
		user.Role = "superadmin"
	})

	client.ActingAs(&admin).
		Post("/admin/roles", url.Values{
			"name":        {"Editor"},
			"slug":        {"editor"},
			"description": {"Can edit content"},
		}).
		AssertRedirect("/admin/roles")

	client.Create(factories.User, func(user *userdomain.User) {
		user.Name = "Morgan Reader"
		user.Email = "alex@example.test"
		user.Role = "editor"
	})
	client.Create(factories.User, func(user *userdomain.User) {
		user.Name = "Alex Example"
		user.Email = "other@example.test"
	})

	page := client.ActingAs(&admin).
		Get("/admin/users?search=ALEX&role=editor&page=2").
		AssertOK().
		AssertInertia("Admin/Users")
	page.AssertProp("users.total", 1)
	page.AssertProp("users.page", 1)
	page.AssertProp("users.search", "ALEX")
	page.AssertProp("users.role", "editor")
	page.AssertProp("users.users.0.email", "alex@example.test")
}

func TestSuperadminsCanSearchFilterAndPaginateRoles(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(user *userdomain.User) {
		user.Role = "superadmin"
	})

	for i := 0; i < 26; i++ {
		slug := fmt.Sprintf("team-%02d", i)
		client.ActingAs(&admin).
			Post("/admin/roles", url.Values{
				"name":        {fmt.Sprintf("Team %02d", i)},
				"slug":        {slug},
				"description": {"Operations access"},
			}).
			AssertRedirect("/admin/roles")
	}

	page := client.ActingAs(&admin).
		Get("/admin/roles?search=team&type=custom&page=2").
		AssertOK().
		AssertInertia("Admin/Roles")
	page.AssertProp("roles.total", 26)
	page.AssertProp("roles.page", 2)
	page.AssertProp("roles.last_page", 2)
	page.AssertProp("roles.previous_page", 1)
	page.AssertProp("roles.next_page", 0)
	page.AssertProp("roles.search", "team")
	page.AssertProp("roles.type", "custom")
	page.AssertProp("roles.roles.0.slug", "team-25")

	systemRoles := client.ActingAs(&admin).
		Get("/admin/roles?type=system").
		AssertOK().
		AssertInertia("Admin/Roles")
	systemRoles.AssertProp("roles.total", 2)
}

func TestRegularUsersCannotAccessAdminFeatures(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).
		Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard/User")

	client.ActingAs(&user).Get("/admin/users").AssertStatus(403)
	client.ActingAs(&user).Get("/admin/roles").AssertStatus(403)
	client.ActingAs(&user).Post("/system-settings", url.Values{
		"system_name":     {"Not allowed"},
		"logo_url":        {"https://example.com/logo.png"},
		"color_primary":   {"#5D87FF"},
		"color_secondary": {"#2A3547"},
		"color_tertiary":  {"#FFAE1F"},
		"timezone":        {"UTC"},
	}).AssertStatus(403)
	client.AssertDatabaseEmpty("system_settings")
}

func TestLastSuperadminCannotDemoteOrDeleteThemself(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(user *userdomain.User) {
		user.Role = "superadmin"
	})

	client.ActingAs(&admin).
		Put(fmt.Sprintf("/admin/users/%d/role", admin.ID), url.Values{"role": {"user"}}).
		AssertInvalid("role")
	client.ActingAs(&admin).
		Delete(fmt.Sprintf("/admin/users/%d", admin.ID)).
		AssertInvalid("user")
	client.AssertDatabaseHas("users", db.Values{"id": admin.ID, "role": "superadmin"})
}

func TestSuperadminCanDeleteAnotherSuperadminWhenNotLast(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(user *userdomain.User) {
		user.Role = "superadmin"
	})
	other := client.Create(factories.User, func(user *userdomain.User) {
		user.Role = "superadmin"
	})

	client.ActingAs(&admin).
		Delete(fmt.Sprintf("/admin/users/%d", other.ID)).
		AssertRedirect("/admin/users")
	client.AssertDatabaseMissing("users", db.Values{"id": other.ID})

	client.ActingAs(&admin).
		Put(fmt.Sprintf("/admin/users/%d/role", admin.ID), url.Values{"role": {"user"}}).
		AssertInvalid("role")
	client.AssertDatabaseHas("users", db.Values{"id": admin.ID, "role": "superadmin"})
}
