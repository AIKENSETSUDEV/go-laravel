package feature_test

import (
	"testing"

	"go.laravel.com/db"

	"app/database/factories"
	"app/tests"
)

func TestRegistrationCreatesAnAuthenticatedUser(t *testing.T) {
	client := tests.New(t)

	client.PostJSON("/api/auth/register", map[string]string{
		"name":                  "Taylor",
		"email":                 "Taylor@example.com",
		"password":              "secret123",
		"password_confirmation": "secret123",
	}).
		AssertOK().
		AssertJSONPath("user.email", "taylor@example.com").
		AssertJSONPath("user.role", "user")

	client.AssertDatabaseHas("users", db.Values{
		"name":  "Taylor",
		"email": "taylor@example.com",
		"role":  "user",
	})

	client.Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard/User").
		AssertProp("user.name", "Taylor").
		AssertPropMissing("user.password")

	client.PostJSON("/api/auth/logout", nil).AssertOK()
	client.Get("/dashboard").AssertRedirect("/login")

	client.PostJSON("/api/auth/login", map[string]string{
		"email":    "taylor@example.com",
		"password": "secret123",
	}).AssertOK()
	client.Get("/dashboard").AssertInertia("Dashboard/User").AssertProp("user.name", "Taylor")
}

func TestGuestAuthenticationPagesRender(t *testing.T) {
	client := tests.New(t)

	client.Get("/login").AssertOK().AssertInertia("Auth/Login")
	client.Get("/register").AssertOK().AssertInertia("Auth/Register")
}

func TestLoginAuthenticatesAnExistingUser(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.PostJSON("/api/auth/login", map[string]string{
		"email":    user.Email,
		"password": "password",
	}).
		AssertOK().
		AssertJSONPath("user.email", user.Email)

	client.Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard/User").
		AssertProp("user.name", user.Name)
}

func TestLoginRejectsInvalidCredentials(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.PostJSON("/api/auth/login", map[string]string{
		"email":    user.Email,
		"password": "not-the-password",
	}).
		AssertStatus(422).
		AssertInvalid("email")

	client.Get("/dashboard").AssertRedirect("/login")
}

func TestRegistrationRejectsDuplicateEmail(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.PostJSON("/api/auth/register", map[string]string{
		"name":                  "Another User",
		"email":                 user.Email,
		"password":              "secret123",
		"password_confirmation": "secret123",
	}).
		AssertStatus(422).
		AssertInvalid("email")
}
