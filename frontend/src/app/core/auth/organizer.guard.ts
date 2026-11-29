// Owner: Role 5 (Staff Auth + Check-in Scanner).
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Only organizers may open the "New event" page. Other staff go back to the events list. */
export const organizerGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.ready;
  return auth.isOrganizer() ? true : router.createUrlTree(['/staff/events']);
};
