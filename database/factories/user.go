package factories

import (
	"go.laravel.com/factory"

	"app/internal/user/domain"
)

var User = factory.New(func(fake *factory.Faker) domain.User {
	return domain.User{
		Name:            fake.Name(),
		Email:           fake.Unique().Email(),
		EmailVerifiedAt: new(fake.Now()),
		Password:        fake.Password(),
	}
})

func Unverified(_ *factory.Faker, user *domain.User) {
	user.EmailVerifiedAt = nil
}
