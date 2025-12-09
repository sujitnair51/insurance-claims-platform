# Setup Keycloak in GKE
## Steps

## Step 1 - Create a namespace for keycloak

```
kubectl create namespace keycloak
```

## Step 2 – Create DB credentials for Keycloak
### Run a small Postgres just for Keycloak inside the cluster (good enough for dev; later have move it to Cloud SQL)