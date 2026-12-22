const bytes = new TextEncoder();
async function derive(password, salt) {
  const key = await crypto.subtle.importKey('raw', bytes.encode(password), 'PBKDF2', false, ['deriveBits']);
  const data = await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt:bytes.encode(salt), iterations:100000}, key, 256);
  return btoa(String.fromCharCode(...new Uint8Array(data)));
}

export async function signIn(db, body, register, cookie, json) {
  const { username, password } = body ?? {};
  if (typeof username !== 'string' || !/^[a-zA-Z0-9_-]{3,24}$/.test(username) ||
      typeof password !== 'string' || password.length < 10 || password.length > 128) {
    return json({error:'Use a 3–24 character username and a password of 10–128 characters.'},400);
  }
  const existing = await db.prepare('SELECT * FROM students WHERE name=?').bind(username).first();
  const salt = existing?.salt ?? crypto.randomUUID();
  const digest = await derive(password, salt);
  const id = existing?.id ?? 'student:' + crypto.randomUUID();
  if (register) {
    const added = await db.prepare('INSERT OR IGNORE INTO students VALUES(?,?,?,?)').bind(id,username,salt,digest).run();
    if (!added.meta.changes) return json({error:'That username is taken. Choose another one.'},409);
  } else if (!existing || existing.digest !== digest) {
    return json({error:'Check your username and password.'},401);
  }
  const token = 's' + crypto.randomUUID();
  await db.prepare('INSERT INTO student_sessions VALUES(?,?,?)').bind(token,id,Date.now()+172800000).run();
  return json({id:'student',username},200,{'Set-Cookie':cookie(token,172800)});
}
