# pocketbase-oidc-keycloak

build pocketbase with amended email population logic for OIDC users from Keycloak.

```
cd pocketbase
go build -o pocketbase pb_hooks/main.go
```

This will create a `pocketbase` binary in the `pocketbase` folder that you can use instead of the original one.

The amended logic is in `pb_hooks/main.go` and changes the email population logic for OIDC users to use the `email` claim from Keycloak instead of the default behavior which uses the `preferred_username` claim.
