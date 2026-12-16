const endpoint = '127.0.0.1:27017';
const database = 'smartsociety';
const adminName = 'smartsociety-user-admin';
const appName = 'smartsociety-app';

function connectAs(user, password, authSource) {
  return new Mongo(`mongodb://${user}:${encodeURIComponent(password)}@${endpoint}/?authSource=${authSource}&directConnection=true`);
}

let stage = 'checking the user administrator';
try {
  let adminConnection;
  try {
    adminConnection = connectAs(adminName, passwords.admin, 'admin');
    adminConnection.getDB(database).getUser(appName);
  } catch {
    stage = 'creating the first user administrator';
    const localhost = new Mongo(`mongodb://${endpoint}/?directConnection=true`);
    localhost.getDB('admin').createUser({
      user: adminName,
      pwd: passwords.admin,
      roles: [{ role: 'userAdminAnyDatabase', db: 'admin' }]
    });
    adminConnection = connectAs(adminName, passwords.admin, 'admin');
  }

  stage = 'checking the application database role';
  const appDb = adminConnection.getDB(database);
  const appUser = appDb.getUser(appName);
  if (!appUser) {
    appDb.createUser({ user: appName, pwd: passwords.app, roles: [{ role: 'readWrite', db: database }] });
  } else if (appUser.roles.length !== 1 || appUser.roles[0].role !== 'readWrite' || appUser.roles[0].db !== database) {
    throw new Error('Unexpected application user privileges.');
  }

  stage = 'verifying application credentials';
  connectAs(appName, passwords.app, database).getDB(database).complaints.findOne({}, { _id: 1 });
  print('MongoDB application credentials and scoped database role are ready.');
} catch (error) {
  print(`MongoDB credential setup failed while ${stage} (${error.codeName || error.name}).`);
  quit(1);
}
