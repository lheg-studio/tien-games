/* Notificaciones nativas Android. El registro del token se conecta al backend
   seguro en la siguiente etapa; nunca se guarda una clave privada en la app. */
(async function () {
  if (!window.Capacitor || !window.Capacitor.isNativePlatform?.()) return;
  try {
    const { PushNotifications } = window.Capacitor.Plugins || {};
    if (!PushNotifications) return;
    let permission = await PushNotifications.checkPermissions();
    if (permission.receive !== 'granted') permission = await PushNotifications.requestPermissions();
    if (permission.receive !== 'granted') return;
    await PushNotifications.register();
    PushNotifications.addListener('registration', token => {
      console.info('[TIEN GAMES ADMIN] Dispositivo listo para registrar token push.');
      window.dispatchEvent(new CustomEvent('tien:push-token', { detail: { value: token.value } }));
    });
    PushNotifications.addListener('registrationError', error => console.warn('No se pudo registrar push:', error));
    PushNotifications.addListener('pushNotificationReceived', notification => {
      window.dispatchEvent(new CustomEvent('tien:push-received', { detail: notification }));
    });
    PushNotifications.addListener('pushNotificationActionPerformed', action => {
      window.dispatchEvent(new CustomEvent('tien:push-opened', { detail: action }));
    });
  } catch (error) {
    console.warn('Push nativo no disponible todavía:', error);
  }
})();
