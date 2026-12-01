import { ExternalLink, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { APIKEY_FUN_REGISTER_URL } from '../../utils/apikeyFunLinks';
import './ApiKeyFunPromotionHeader.css';

export function ApiKeyFunPromotionHeader({ onOpen }: { onOpen: (url: string) => void }) {
  const { t } = useTranslation();

  return (
    <header className="apikey-fun-header-brand">
      <div className="apikey-fun-brand-main">
        <span className="apikey-fun-brand-logo" aria-hidden="true">
          <Sparkles size={22} />
        </span>
        <div className="apikey-fun-brand-text">
          <div className="apikey-fun-eyebrow-container">
            <span className="apikey-fun-eyebrow">
              {t('apiKeyFun.eyebrow')}
            </span>
          </div>
          <h1>{t('apiKeyFun.title')}</h1>
          <p>{t('apiKeyFun.description')}</p>
        </div>
      </div>
      <div className="apikey-fun-brand-actions">
        <button
          type="button"
          className="btn apikey-fun-register-btn"
          onClick={() => onOpen(APIKEY_FUN_REGISTER_URL)}
        >
          <ExternalLink size={15} aria-hidden="true" />
          <span>{t('apiKeyFun.viewNow')}</span>
        </button>
      </div>
    </header>
  );
}
