package application

import "context"

type PasswordHasher interface {
	Hash(context.Context, string) (string, error)
	CheckLogin(context.Context, string, string) bool
}
