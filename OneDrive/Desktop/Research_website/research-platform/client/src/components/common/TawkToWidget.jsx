import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { hideTawk, syncTawkWidgetVisibility } from '../../services/tawkService';

/**
 * Mounts the official tawk.to live chat widget once based on active WebsiteSettings
 * and hides/minimizes it on admin/authentication routes unless explicitly allowed in Admin Console.
 */
const TawkToWidget = () => {
  const { pathname } = useLocation();
  const { settings } = useSite();
  const liveChatConfig = settings?.liveChat;

  useEffect(() => {
    syncTawkWidgetVisibility(pathname, liveChatConfig);
  }, [pathname, liveChatConfig]);

  useEffect(() => {
    return () => {
      hideTawk();
    };
  }, []);

  return null;
};

export default TawkToWidget;
