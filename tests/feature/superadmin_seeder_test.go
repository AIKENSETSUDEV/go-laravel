package feature_test

import (
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/laraveltest"

	"app/tests"
)

func TestSuperadminSeederCreatesConfiguredAccountAndIsIdempotent(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{
		"SUPERADMIN_NAME":     "Bootstrap Admin",
		"SUPERADMIN_EMAIL":    "admin@example.com",
		"SUPERADMIN_PASSWORD": "secure-test-password",
	}))

	client.Seed("superadmin").
		AssertDatabaseHas("users", db.Values{
			"name":  "Bootstrap Admin",
			"email": "admin@example.com",
			"role":  "superadmin",
		})

	client.Seed("superadmin").AssertDatabaseCount("users", 1)
}
