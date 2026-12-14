import { useCallback, useEffect, useRef } from "react";
import { AsteriskIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { useQRCode } from "hooks/qr-code-context";
import { useAlert } from "hooks/alert-context";
import { useQRCodeScanner } from "hooks/use-qr-code-scanner";
import LayoutPage from "components/layout-page";
import PanelDefault from "components/ui/panel-default";
import HeaderPageTitle from "components/header-page-title";
import ProjectBanner from "components/ui/project/project-banner";
import { useActiveProject } from "hooks/use-project";
import QRCode from "components/ui/qr-code";
import QRCodeTriggerButton from "components/ui/qr-code/qr-code-trigger-button";

import withAuth from "../../auth/auth-with";
import {
  formatObjectComponent,
  formatObjectSpool,
} from "util/formatters/parseQRCode";
import { QRCODE_TYPES } from "types/qr-code-reading";
import { validateFieldsComponent } from "util/validate";
import { PROCESS_FLOW } from "types/process-flow";
import api from "infra/provider/api-web";

async function findOnByCode({ code, route, projectId }) {
  const results = await api.execute[route].find({ params: code, projectId });

  return results?.data?.[0] ?? {};
}

async function checkIfCodeExists(route, code, projectId) {
  if (!code || code.length === 0) return true;

  const response = await findOnByCode({ route, code, projectId });
  const results = response?.codigo === code ? response : null;

  if (!results || results?.codigo?.trim().length === 0) {
    return {
      error: "invalid",
      message: `código: ${code},
          
          O código escaneado sem cadastrado ou não foi encontrado no sistema`,
    };
  }

  return results;
}

function ValidatesQRcode() {
  const {
    setQrCodeReadingType,
    setScannerLocked,
    setCurrentSpool,
    setOpenQRCode,
    setResult,
    setCheckCodeExists,
    setCurrentProcess,
    setOnClose,
    setAction,
  } = useQRCode();

  const { setIsOpen: setOpenAlert, setMessage, setTitle, setType } = useAlert();
  const activeProject = useActiveProject();
  const projectIdRef = useRef(activeProject?.id);
  projectIdRef.current = activeProject?.id;

  const currentRoute = usePathname();
  const router = useRouter();

  const validateQRCode = useCallback(
    async (rawText) => {
      if (rawText.trim().length === 0) {
        return {
          text: null,
          title: "Error",
          type: "error",
          errorMessage: `O QRCode é inválido, ou
        está fora do padrão definido. 
        
        Gere um novo QRCode padronizado.`,
        };
      }

      const dataIsNotValid = [];

      const parsedSpool = formatObjectSpool(rawText);
      if (parsedSpool) {
        setCheckCodeExists(true);
        const isEqualCode = await checkIfCodeExists(
          PROCESS_FLOW.route.boilermaking.name,
          parsedSpool?.codigo,
          projectIdRef.current,
        );

        await setQrCodeReadingType([QRCODE_TYPES.component]);

        if (!isEqualCode || isEqualCode?.error) {
          return {
            text: null,
            title: "Error",
            type: "error",
            errorMessage: isEqualCode?.message,
          };
        }

        const projectText = isEqualCode?.project?.id
          ? `Projeto: ${isEqualCode.project.id}${isEqualCode.project.name ? ` - ${isEqualCode.project.name}` : ""}`
          : "Spool sem projeto";

        return {
          title: "Sucesso",
          type: "success",
          text: `O QRCode está conforme e Válido. 

        Spool: ${parsedSpool.codigo} - ${parsedSpool.descricao}
        ${projectText}`,
        };
      }

      await setQrCodeReadingType([QRCODE_TYPES.component]);
      dataIsNotValid.push("spool");

      const parsedComponent = formatObjectComponent(rawText);
      const hasComponentKeys = Object.keys(parsedComponent).length > 0;

      if (hasComponentKeys) {
        const validation = validateFieldsComponent(parsedComponent);

        if (!validation.valid) {
          dataIsNotValid.push("component");
          return {
            text: null,
            title: "Error",
            type: "error",
            errorMessage: `O QRCode "COMPONENTE" é inválido, está fora do padrão definido. 
      Gere um novo QRCode padronizado.
        
      CAMPO INVÁLIDO: ${validation.missingFields}
    `,
          };
        }

        setCheckCodeExists(true);
        const isEqualCode = await checkIfCodeExists(
          "component",
          parsedComponent?.COD_PRODUTO,
          projectIdRef.current,
        );

        if (!isEqualCode || isEqualCode?.error) {
          return {
            text: null,
            title: "Error",
            type: "error",
            errorMessage: isEqualCode?.message,
          };
        }

        return {
          title: "Sucesso",
          type: "success",
          text: `O QRCode está conforme e Válido. 

        Componente: ${parsedComponent?.COD_PRODUTO} - ${parsedComponent?.DESC}`,
        };
      }

      if (
        dataIsNotValid.includes("spool") &&
        !dataIsNotValid.includes("component")
      ) {
        return {
          text: null,
          title: "Alert",
          type: "alert",
          errorMessage: `O QRCode é inválido, ou
        está fora do padrão definido. 
        
        Gere um novo QRCode padronizado.`,
        };
      }

      return { text: null };
    },
    [setCheckCodeExists, setQrCodeReadingType],
  );

  const handleAlertClose = useCallback(() => {
    setOpenAlert(false);
    setTitle("Error");
    setType("error");
    setMessage(null);
  }, [setMessage, setOpenAlert, setTitle, setType]);

  const { isOpen, isPaused, lastResult, handleScan, handleClose } =
    useQRCodeScanner({
      onExtract: validateQRCode,
      onAlertClose: handleAlertClose,
      stopOnAlertClose: true,
    });

  const assignDefaultStandards = useCallback(() => {
    setQrCodeReadingType([QRCODE_TYPES.spool, QRCODE_TYPES.component]);
    setCheckCodeExists(false);

    setOnClose(() => {
      return () => {
        setOpenQRCode(false);
        setResult(null);
        setScannerLocked(true);
        router.replace("/");
      };
    });

    setAction(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openModalQRCode(e) {
    e?.preventDefault?.();
    if (isOpen) return;
    setOpenQRCode(true);
    setOpenAlert(false);
    setCurrentSpool(null);
    setCheckCodeExists(false);
    setScannerLocked(false);
    setCurrentProcess(currentRoute.replace("/", ""));
  }

  useEffect(() => {
    assignDefaultStandards();

    setCheckCodeExists(false);
    setOpenAlert(false);
    setResult(null);
    setOpenQRCode(false);
    setScannerLocked(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <LayoutPage title={true} subTitle="Validar QRCode" fit>
      <PanelDefault fit>
        <HeaderPageTitle
          title="Validar QRCode"
          text="Ler QRCode e validar campos spool e componentes"
        />
        <ProjectBanner project={activeProject} />
      </PanelDefault>
      <QRCode
        isOpen={isOpen}
        paused={isPaused}
        onScan={handleScan}
        onClose={handleClose}
        lastResult={lastResult}
      >
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-center">
            Ler o QRCode do Spool e Componentes.
          </h2>
          <p className="text-sm font-semibold flex flex-row">
            <AsteriskIcon className="size-4 text-red-400" />
            Verificar os campos e dados, validar o QRCode.
          </p>
        </div>

        <div className="w-full flex flex-row items-center justify-center pt-2">
          <div className="w-full flex flex-row items-center justify-center">
            <QRCodeTriggerButton
              onClick={(e) => openModalQRCode(e)}
              disabled={isOpen}
              title="Ler QRCode."
              className="w-auto min-h-12 flex-row gap-2 whitespace-nowrap px-4 text-sm sm:flex-row sm:gap-2 sm:text-sm"
              labelClassName="whitespace-nowrap"
              iconClassName="size-5"
            />
          </div>
        </div>
      </QRCode>
    </LayoutPage>
  );
}

export default withAuth(ValidatesQRcode);
