import { expect, test } from './fixtures.mjs';

const ACUMBAMAIL_FORM = 'https://acumbamail.com/newform/subscribe/oxEK4ktFGBrvaWmxiDJqDC/62147/';

const PAGES_WITH_THE_FORM = ['/', '/blog/'];

// Answers in place of Acumbamail and keeps what the page tried to send.
const answerForAcumbamail = async (page) => {
  const sentRequests = [];
  await page.route('https://acumbamail.com/**', (route) => {
    sentRequests.push(route.request());
    return route.fulfill({ status: 200, body: '' });
  });
  return sentRequests;
};

for (const path of PAGES_WITH_THE_FORM) {
  test.describe(`newsletter form of ${path}`, () => {
    test('without consent nothing is sent and the checkbox is marked as invalid', async ({ page }) => {
      const sentRequests = await answerForAcumbamail(page);
      await page.goto(path);

      await page.getByRole('textbox', { name: 'Adreça de correu electrònic' }).fill('prova@example.test');
      await page.getByRole('button', { name: 'Subscriu-me' }).click();

      await expect(page.locator('#nl-message')).toHaveText('Has d\'acceptar la política de privacitat per continuar.');
      await expect(page.getByRole('checkbox', { name: 'He llegit i accepto' })).toHaveAttribute('aria-invalid', 'true');
      expect(sentRequests).toEqual([]);
    });

    test('giving consent after the error clears the invalid mark', async ({ page }) => {
      await answerForAcumbamail(page);
      await page.goto(path);
      const consent = page.getByRole('checkbox', { name: 'He llegit i accepto' });
      await page.getByRole('textbox', { name: 'Adreça de correu electrònic' }).fill('prova@example.test');
      await page.getByRole('button', { name: 'Subscriu-me' }).click();
      await expect(consent).toHaveAttribute('aria-invalid', 'true');

      await consent.check();

      await expect(consent).not.toHaveAttribute('aria-invalid');
    });

    test('an invalid email sends nothing', async ({ page }) => {
      const sentRequests = await answerForAcumbamail(page);
      await page.goto(path);

      await page.getByRole('textbox', { name: 'Adreça de correu electrònic' }).fill('aixo-no-es-un-correu');
      await page.getByRole('checkbox', { name: 'He llegit i accepto' }).check();
      await page.getByRole('button', { name: 'Subscriu-me' }).click();

      await expect(page.locator('#nl-message')).toHaveText('');
      await expect(page.getByRole('button', { name: 'Subscriu-me' })).toBeEnabled();
      expect(sentRequests).toEqual([]);
    });

    test('with consent the address is sent once to Acumbamail and the page stays', async ({ page }) => {
      const sentRequests = await answerForAcumbamail(page);
      await page.goto(path);
      const email = page.getByRole('textbox', { name: 'Adreça de correu electrònic' });

      await email.fill('prova@example.test');
      await page.getByRole('checkbox', { name: 'He llegit i accepto' }).check();
      await page.getByRole('button', { name: 'Subscriu-me' }).click();

      await expect(page.locator('#nl-message')).toHaveText('Gràcies! Revisa el teu correu per confirmar la subscripció.');
      await expect(email).toHaveValue('');
      await expect(page).toHaveURL(path);
      expect(sentRequests.map((request) => `${request.method()} ${request.url()}`)).toEqual([`POST ${ACUMBAMAIL_FORM}`]);
      const sentForm = await new Response(sentRequests[0].postDataBuffer(), { headers: await sentRequests[0].allHeaders() }).formData();
      expect(Object.fromEntries(sentForm)).toEqual({ email_1: 'prova@example.test', a1277065c: '', b1277065c: '', ok_redirect: '' });
    });

    test('a network failure shows an error and lets the reader try again', async ({ page }) => {
      await page.route('https://acumbamail.com/**', (route) => route.abort());
      await page.goto(path);

      await page.getByRole('textbox', { name: 'Adreça de correu electrònic' }).fill('prova@example.test');
      await page.getByRole('checkbox', { name: 'He llegit i accepto' }).check();
      await page.getByRole('button', { name: 'Subscriu-me' }).click();

      await expect(page.locator('#nl-message')).toHaveText('Alguna cosa ha anat malament. Torna-ho a intentar.');
      await expect(page.getByRole('button', { name: 'Subscriu-me' })).toBeEnabled();
    });
  });
}
