import admin from 'firebase-admin';

const serviceAccount = {
    "type": "service_account",
    "project_id": "resudi-ai",
    "private_key_id": "dac23d1fc64ba6da2668f44931a55a2c0bfaf2cd",
    "private_key": `-----BEGIN PRIVATE KEY-----\\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC2MpJMtfJ2D+I/\\ngT7cjkVJWw2nmIYJNZEcV4lmathNUxd8q8ElAZZSlMR5dVPZhuHhHVusEdGvk1+A\\n5iKYhhCcuQ/4xzh2iGxR6u4pjwpxw5ydTHkE/z55jFZtJ+8M136piSAcZ+FZrfH/\\nPTsw7Zc9+k9ugmzEmYJrZ0oKeNVOw5+zvhuyR6SVLUYs2vJ80dWqe1660b+sb9dv\\nWBac9CrCfmsE6Alv/G4sOXCshIDdgzY+1ZNC8FfETu+waoo/QI+V/Kzh+z2zvAvj\\n3EAV7eX/NPEkkR6j0I3gAxNaHR+DJpCP/cmfiLe9RFN9xhxveWDVp1LlCTwWJIDZ\\nQtACbUvbAgMBAAECggEAREUs1ruyr5SCFYOrd1+EDNmmgy8+wkKlLjaK0KqmhErn\\nWRrOk7xFhIokGNLi6XaGOyESEabXqG+TcKxLOFW78c3Sc0jLGndCB2v9c+saYciH\\nbdWS31F5KnhwhhRZmblBx+sO8jXmlgD81cQu4sWUT2/0xZbvhLd0zCP29XeTjiBT\\nYpzs+OLBbTj+e9trXAqOLhFrgchO3a7XHUPFxYwC/RGdEuq+vDJM/8svNAVpZfi7\\n9C98UmEeZmbkUEc3sHxUpvOIr5yRGgg9pYpgXoBjXN+z92S9lq6UC137/xvNz3Mg\\ncF2g8DgirFQSt3PvTrKkgRNpENuCkMuK5bTSwMUCgQKBgQDZ5ekGko7GGaQwLdO0\\ntTGaNQIgR5pV0NZmlortnMVBuI1takvMnhvlU/N5X91Bp7Gy+jtO+DDq9X7H2u2L\\nZ+i2kgrGGlU2vCiY34tN8w+oS3UiYBgyAbCBWkkPWkpF+F+13t5FzMI/0/fGp0fL\\nEIBwxM0wmfoK7krzG5hYLAEHQQKBgQDWDou6YO6AQ5zlXczsU5wqEF5M6t+WvyyZ\\nLdZKtgDOfHi4Fhp+vGmGGiUuJvYltRUDfjHTmiNL1DsdwwqYSSun5s5OCQegYaze\\nPMlk4eddM/OsIAZ+CHEv+jj+0+Kvjx/h8T6xLtMoCuvhld0fcLyWP9OookQ/3J0K\\nlbX447eIGwKBgQCmuda94rJAPip1evs8kFAt8FV6IY+kDjGfOZ2ABq6ghPgiOm1Z\\nWbl6lev8eS+xJwE/M1ziJeI4RjQF9CxCuPVFjSWVQ1zkjsB5iMLsmAjo+yPbc6/P\\nw58susqgZrPiKhQB81AcFHqloCk85Y53gF7m6o8emxLJ/l92+Sxueu0mgQKBgQCJ\\n2LwqvhlZCDGVk55P4lgCzp+rsOVj0qEJ0/bYDfTfBFFJWxKc4wChl1yyJ+0Dw2VQ\\n5od32R85yeZ3+A5um1A9w+i/YBlFMyF7zHF1QfUYlEgrZERKDW22k9D4acLlg6no\\nes8Ak0Lv2nikwTmw8YzAxUGsqzKAXbXUBy00ppCeWQKBgFtwmSp6nv1C4t89JrGD\\nZASK8X8nw2fbJx17KdNh8Y8rJjzsLKaNeIN1BUiWrAtFE4eLwb7JDpkKPdKisdQE\\nmNERSIZ8BmQ3socaDCntjU8erlVVdQT03h/yuXv3CukUqWOkpRiZzfuNyF3hjI0a\\nY4GyV/JHzJIA3LXIQP+4S01j\\n-----END PRIVATE KEY-----`,
    "client_email": "firebase-adminsdk-fbsvc@resudi-ai.iam.gserviceaccount.com",
    "client_id": "111923289160016753216",
    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
    "token_uri": "https://oauth2.googleapis.com/token",
    "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
    "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40resudi-ai.iam.gserviceaccount.com",
    "universe_domain": "googleapis.com"
} as any;

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
}

export const adminAuth = admin.auth();
export const adminDb = admin.firestore();
