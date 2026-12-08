package routes

import (
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/internal/user/domain"
)

func Channels(channel *routing.Channels) {
	channel.Private("example-channel", func(_ *web.Request, _ *domain.User) (bool, error) {
		return true, nil
	})
}
