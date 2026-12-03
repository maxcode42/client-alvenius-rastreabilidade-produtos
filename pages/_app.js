import { QRCodeProvider } from "hooks/qr-code-context";
import { AlertProvider } from "hooks/alert-context";
import { AuthProvider } from "../auth/auth-context";
import { MenuProvider } from "hooks/menu-context";
import { ProjectProvider } from "hooks/use-project";
import { useProjectGuard } from "hooks/use-project-guard";
import AlertCustom from "components/ui/alert";

import "./styles/globals.css";

function ProjectGate({ children }) {
  const { allowed } = useProjectGuard();

  return allowed ? children : null;
}

export default function App({ Component, pageProps }) {
  return (
    <AlertProvider>
      <QRCodeProvider>
        <AuthProvider>
          <ProjectProvider>
            <MenuProvider>
              <ProjectGate>
                <Component {...pageProps} />
              </ProjectGate>
            </MenuProvider>
          </ProjectProvider>
        </AuthProvider>
      </QRCodeProvider>
      <AlertCustom />
    </AlertProvider>
  );
}
