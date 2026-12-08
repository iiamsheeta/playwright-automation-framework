
import { test, expect } from '@playwright/test';
import { AppointmentPage } from '../../pages/appointment/AppointmentPage';
import { Navigation } from '../../utils/navigation';

test('Create Appointment via Patient Table (Old Flow)', async ({ page }) => {

  const appointmentPage = new AppointmentPage(page);

  // Navigate to Patient Management
  await Navigation.goToPatients(page);

  // Open appointment registration
  await appointmentPage.openCreateAppointment();

  // Fill appointment form
  await appointmentPage.fillAppointmentForm();

  // Select tomorrow to avoid past-time validation
  await appointmentPage.changeAppointmentDateToNextDay();

  // Save appointment
  await appointmentPage.saveAppointment();

  // Verify registration modal closes successfully
  await expect(
    page.getByRole('dialog', { name: /appointment registration/i })
  ).toBeHidden();

});
