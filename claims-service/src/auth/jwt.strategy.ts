import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwksClient } from 'jwks-rsa';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private client: JwksClient;

  constructor() {
    const issuer = process.env.KEYCLOAK_ISSUER_URL;
    const jwksUri = process.env.KEYCLOAK_JWKS_URL;

    if (!issuer || !jwksUri) {
      throw new Error('Keycloak environment variables are not set');
    }

    // Create custom JWKS client (supports non-HTTPS)
    const client = new JwksClient({
      jwksUri,
      cache: true,
      rateLimit: true,
      jwksRequestsPerMinute: 10,
      // strictSsl: false,   // <--- WORKS HERE // it fails in tekton pipeline build // have to look for a better fix
    });

    const getKey = (header, callback) => {
      client.getSigningKey(header.kid)
        .then(key => callback(null, key.getPublicKey()))
        .catch(err => callback(err));
    };

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,

      issuer,
      audience: undefined, // allow any for now

      algorithms: ['RS256'],
      secretOrKeyProvider: getKey,   // <<< IMPORTANT
    });

    this.client = client;
  }

  validate(payload: any) {
    return {
      userId: payload.sub,
      username: payload.preferred_username,
      roles: payload.realm_access?.roles || [],
    };
  }
}
