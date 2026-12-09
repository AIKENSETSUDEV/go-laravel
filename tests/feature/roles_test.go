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
		"system_name": {"Not allowed"},
		"logo_url":    {"https://example.com/logo.png"},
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
