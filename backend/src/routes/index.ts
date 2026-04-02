import { Router } from 'express';
import plantsRouter from './plants';
import inventoryRouter from './inventory';
import remindersRouter from './reminders';
import eventsRouter from './events';
import externalRouter from './external';
import settingsRouter from './settings';

const router = Router();

router.use('/species', plantsRouter);
router.use('/inventory', inventoryRouter);
router.use('/reminders', remindersRouter);
router.use('/events', eventsRouter);
router.use('/external', externalRouter);
router.use('/settings', settingsRouter);

export default router;
