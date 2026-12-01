import { QRCodeProvider } from "hooks/qr-code-context";
import { AlertProvider } from "hooks/alert-context";
import { AuthProvider } from "../auth/auth-context";
import { MenuProvider } from "hooks/menu-context";
import AlertCustom from "components/ui/alert";

import "./styles/globals.css";

export default function App({ Component, pageProps }) {
  return (
    <AlertProvider>
      <QRCodeProvider>
        <AuthProvider>
          <MenuProvider>
            <Component {...pageProps} />
          </MenuProvider>
        </AuthProvider>
      </QRCodeProvider>
      <AlertCustom />
    </AlertProvider>
  );
}
