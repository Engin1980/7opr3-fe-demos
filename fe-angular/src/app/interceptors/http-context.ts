import { HttpContextToken } from '@angular/common/http';

/** Pro přihlášení/odhlášení: odpověď 401 nemá spustit globální odhlášení. */
export const SKIP_UNAUTHORIZED_HANDLER = new HttpContextToken<boolean>(() => false);
