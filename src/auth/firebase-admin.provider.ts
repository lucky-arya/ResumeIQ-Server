// src/auth/firebase-admin.provider.ts
import { initializeApp, getApps, getApp, cert } from 'firebase-admin';
import { ConfigService } from '@nestjs/config';

export function createFirebaseAdminApp(configService: ConfigService) {
    if (getApps().length) return getApp(); // avoid re-initializing on hot reload

    const projectId = configService.get<string>('FIREBASE_PROJECT_ID');
    const clientEmail = configService.get<string>('FIREBASE_CLIENT_EMAIL');
    const privateKey = configService.get<string>('FIREBASE_PRIVATE_KEY');

    if (!projectId || !clientEmail || !privateKey || 
        projectId.includes('from_service_account_json') || 
        clientEmail.includes('from_service_account_json') || 
        privateKey.includes('from_service_account_json')) {
        console.warn('⚠️ WARNING: Firebase configuration is missing or using placeholder values. Firebase authentication will not work.');
        return null;
    }

    try {
        return initializeApp({
            credential: cert({
                projectId,
                clientEmail,
                privateKey: privateKey.replace(/\\n/g, '\n'),
            }),
        });
    } catch (error: any) {
        console.error('❌ ERROR: Failed to initialize Firebase Admin SDK:', error.message);
        return null;
    }
}
