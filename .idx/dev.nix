# dev.nix
# Learn more: https://developers.google.com/idx/guides/customize-idx-env
{ pkgs, ... }: {
  # Specify nixpkgs channel
  channel = "stable-25.05";

  # Packages available in the environment
  packages = [
    pkgs.nodejs_20
    pkgs.firebase-tools      # ✅ Firebase CLI
    pkgs.jdk17               # ✅ Required for Firebase emulators
    pkgs.watchman            # ✅ Helps React Native dev servers
    pkgs.git
  ];

  # Set environment variables
  env = {
    EXPO_USE_FAST_RESOLVER = 1;
    FIREBASE_EMULATOR_HUB = "localhost:4400";
    FIREBASE_AUTH_EMULATOR_HOST = "localhost:9099";
    FIRESTORE_EMULATOR_HOST = "localhost:8080";
  };

  idx = {
    extensions = [
      "msjsdiag.vscode-react-native"
      "firebase.firebase-vscode"  # ✅ Firebase Tools Extension
    ];

    workspace = {
      # Runs once when workspace is first created
      onCreate = {
        install = ''
          echo "Installing dependencies..."
          npm ci --prefer-offline --no-audit --no-progress --timing
          npm i @expo/ngrok@^4.1.0 firebase-tools --save-dev
          echo "Firebase setup complete."
        '';
      };

      # Runs each time the workspace restarts
      onStart = {
        # android = ''
        #   echo -e "\033[1;33mWaiting for Android emulator to be ready...\033[0m"
        #   adb -s emulator-5554 wait-for-device
        #   npm run android
        # '';
        # firebase = ''
        #   echo -e "\033[1;32mStarting Firebase emulators...\033[0m"
        #   firebase emulators:start --only auth,firestore --import=./firebase-data --export-on-exit &
        # '';
      };
    };

    # Enable live previews (for web)
    previews = {
      enable = true;
      previews = {
        web = {
          command = [ "npm" "run" "web" "--" "--port" "$PORT" ];
          manager = "web";
        };
        android = {
          command = [ "tail" "-f" "/dev/null" ];
          manager = "web";
        };
      };
    };
  };
}
