# Siberian · Продажи для Expo

Подготовленный перенос интерфейса Android 1.4 на Expo SDK 55. В приложении есть журнал продаж, корзина, каталог, выгрузка Excel и импорт резервной копии.

## Подключение к Expo

Сначала установите зависимости и привяжите репозиторий к проекту в нужном аккаунте Expo.

```sh
npm install
npx expo install --fix
npx expo install expo-updates expo-file-system expo-document-picker expo-sharing react-native-webview react-native-safe-area-context
npx --yes eas-cli@latest whoami
npx --yes eas-cli@latest init --id 3198939d-ef95-4abc-b6b4-413e53914b25
npx --yes eas-cli@latest build:configure
npx --yes eas-cli@latest update:configure
```

Для тестовой установки настройте профиль сборки Android с форматом APK и используйте тестовый канал. Проверьте экспорт Excel, восстановление старой копии и обновление по кнопке перед выпуском.

Сборку для установки поверх версии 1.4 нужно подписать существующим ключом приложения `uz.siberian.sales`. Храните ключ отдельно от репозитория и перед сборкой проверьте сертификат. Резервная копия из версии 1.4 переносится через «Настройки → Резервная копия». Сделайте её перед переходом, поскольку адрес хранилища интерфейса меняется в Expo.

Проект Expo создан. Конфигурация EAS Update и установочная сборка ещё не готовы.


