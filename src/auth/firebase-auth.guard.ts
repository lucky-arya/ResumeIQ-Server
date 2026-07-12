// src/auth/firebase-auth.guard.ts
import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getApps } from 'firebase-admin';
import { getAuth } from 'firebase-admin/auth';
import { createFirebaseAdminApp } from './firebase-admin.provider';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
    constructor(private configService: ConfigService) {
        createFirebaseAdminApp(this.configService);
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const authHeader = request.headers.authorization;

        if (!authHeader?.startsWith('Bearer ')) {
            throw new UnauthorizedException('Missing or malformed Authorization header');
        }

        const idToken = authHeader.split('Bearer ')[1];

        try {
            if (getApps().length === 0) {
                throw new UnauthorizedException('Firebase Admin SDK is not initialized. Check server logs.');
            }
            const decodedToken = await getAuth().verifyIdToken(idToken);
            request.user = decodedToken; // attaches { uid, email, ... } — controller can read this
            return true;
        } catch (err: any) {
            throw new UnauthorizedException(err.message || 'Invalid or expired token');
        }
    }
}
