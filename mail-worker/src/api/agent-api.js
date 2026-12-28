import app from '../hono/hono';
import result from '../model/result';
import accountService from '../service/account-service';
import emailService from '../service/email-service';
import attService from '../service/att-service';
import userContext from '../security/user-context';

app.get('/agent/me', (c) => {
	const user = userContext.getUser(c);
	return c.json(result.ok({
		userId: user.userId,
		email: user.email,
	}));
});

app.get('/agent/accounts', async (c) => {
	return c.json(result.ok(await accountService.list(c, c.req.query(), userContext.getUserId(c))));
});

app.get('/agent/email/list', async (c) => {
	const data = await emailService.list(c, c.req.query(), userContext.getUserId(c));
	return c.json(result.ok(data));
});

app.get('/agent/email/search', async (c) => {
	const data = await emailService.search(c, c.req.query(), userContext.getUserId(c));
	return c.json(result.ok(data));
});

app.get('/agent/email/latest', async (c) => {
	const data = await emailService.latest(c, c.req.query(), userContext.getUserId(c));
	return c.json(result.ok(data));
});

app.get('/agent/email/attList', async (c) => {
	return c.json(result.ok(await attService.list(c, c.req.query(), userContext.getUserId(c))));
});

app.post('/agent/email/send', async (c) => {
	const email = await emailService.send(c, await c.req.json(), userContext.getUserId(c));
	return c.json(result.ok(email));
});

app.put('/agent/email/read', async (c) => {
	const body = await c.req.json();
	const emailIds = Array.isArray(body.emailIds)
		? body.emailIds.map(Number)
		: String(body.emailIds ?? '').split(',').map(Number);
	await emailService.read(c, { ...body, emailIds }, userContext.getUserId(c));
	return c.json(result.ok());
});

app.delete('/agent/email/delete', async (c) => {
	const query = c.req.query();
	const emailIds = Array.isArray(query.emailIds)
		? query.emailIds.join(',')
		: String(query.emailIds ?? '');
	await emailService.delete(c, { ...query, emailIds }, userContext.getUserId(c));
	return c.json(result.ok());
});
