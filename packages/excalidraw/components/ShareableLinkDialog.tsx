import { useRef, useState } from "react";

import { trackEvent } from "../analytics";
import { copyTextToSystemClipboard } from "../clipboard";
import { getReadmeBadgeMarkdown } from "../data/readmeBadge";
import { useCopyStatus } from "../hooks/useCopiedIndicator";
import { useI18n } from "../i18n";

import { Dialog } from "./Dialog";
import { FilledButton } from "./FilledButton";
import { TextField } from "./TextField";
import { copyIcon } from "./icons";

import "./ShareableLinkDialog.scss";

export type ShareableLinkDialogProps = {
  link: string;

  onCloseRequest: () => void;
  setErrorMessage: (error: string) => void;
};

export const ShareableLinkDialog = ({
  link,
  onCloseRequest,
  setErrorMessage,
}: ShareableLinkDialogProps) => {
  const { t } = useI18n();
  const [, setJustCopied] = useState(false);
  const timerRef = useRef<number>(0);
  const ref = useRef<HTMLInputElement>(null);

  const copyRoomLink = async () => {
    try {
      await copyTextToSystemClipboard(link);
    } catch (e) {
      setErrorMessage(t("errors.copyToSystemClipboardFailed"));
    }
    setJustCopied(true);

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      setJustCopied(false);
    }, 3000);

    ref.current?.select();
  };
  const { onCopy, copyStatus } = useCopyStatus();
  const badgeCopy = useCopyStatus();
  const badgeMarkdown = getReadmeBadgeMarkdown(link);

  const copyReadmeBadge = async () => {
    try {
      await copyTextToSystemClipboard(badgeMarkdown);
      badgeCopy.onCopy();
      trackEvent("export", "readmeBadge", "ui");
    } catch (e) {
      setErrorMessage(t("errors.copyToSystemClipboardFailed"));
    }
  };
  return (
    <Dialog onCloseRequest={onCloseRequest} title={false} size="small">
      <div className="ShareableLinkDialog">
        <h3>Shareable link</h3>
        <div className="ShareableLinkDialog__linkRow">
          <TextField
            ref={ref}
            label="Link"
            readonly
            fullWidth
            value={link}
            selectOnRender
          />
          <FilledButton
            size="large"
            label={t("buttons.copyLink")}
            icon={copyIcon}
            status={copyStatus}
            onClick={() => {
              onCopy();
              copyRoomLink();
            }}
          />
        </div>
        <div className="ShareableLinkDialog__linkRow">
          <TextField
            label={t("readmeBadge.label")}
            readonly
            fullWidth
            value={badgeMarkdown}
          />
          <FilledButton
            size="large"
            label={t("readmeBadge.button")}
            icon={copyIcon}
            status={badgeCopy.copyStatus}
            onClick={copyReadmeBadge}
          />
        </div>
        <div className="ShareableLinkDialog__hint">{t("readmeBadge.hint")}</div>
        <div className="ShareableLinkDialog__description">
          🔒 {t("alerts.uploadedSecurly")}
        </div>
      </div>
    </Dialog>
  );
};
