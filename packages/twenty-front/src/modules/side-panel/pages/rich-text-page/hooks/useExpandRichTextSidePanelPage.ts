import { useLingui } from '@lingui/react/macro';
import { isNonEmptyString } from '@sniptt/guards';
import { AppPath } from 'twenty-shared/types';
import { getAppPath, isDefined } from 'twenty-shared/utils';

import { objectMetadataItemFamilySelector } from '@/object-metadata/states/objectMetadataItemFamilySelector';
import { recordPageLayoutByObjectMetadataIdFamilySelector } from '@/page-layout/states/selectors/recordPageLayoutByObjectMetadataIdFamilySelector';
import { useNavigateToRecordPageFromSidePanel } from '@/side-panel/pages/record-page/hooks/useNavigateToRecordPageFromSidePanel';
import { viewableRichTextComponentState } from '@/side-panel/pages/rich-text-page/states/viewableRichTextComponentState';
import {
  getRichTextSidePanelExpandTabId,
  getRichTextSidePanelRecordTabId,
} from '@/side-panel/pages/rich-text-page/utils/getRichTextSidePanelExpandTabId';
import { type SidePanelExpandTarget } from '@/side-panel/types/SidePanelExpandTarget';
import { useAtomFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { isMatchingPathname } from '~/utils/isMatchingPathname';

export const useExpandRichTextSidePanelPage =
  (): SidePanelExpandTarget | null => {
    const { t } = useLingui();

    const { recordId, objectNameSingular, fieldName } = useAtomStateValue(
      viewableRichTextComponentState,
    );

    const { navigateToRecordPage } = useNavigateToRecordPageFromSidePanel();

    const objectMetadataItem = useAtomFamilySelectorValue(
      objectMetadataItemFamilySelector,
      {
        objectName: objectNameSingular,
        objectNameType: 'singular',
      },
    );

    const recordPageLayout = useAtomFamilySelectorValue(
      recordPageLayoutByObjectMetadataIdFamilySelector,
      { objectMetadataId: objectMetadataItem?.id ?? '' },
    );

    if (!isNonEmptyString(recordId) || !isNonEmptyString(objectNameSingular)) {
      return null;
    }

    const fieldMetadataId = objectMetadataItem?.fields.find(
      (field) => field.name === fieldName,
    )?.id;
    const tabs = recordPageLayout?.tabs ?? [];
    const expandTabId = getRichTextSidePanelExpandTabId({
      tabs,
      fieldMetadataId,
      fieldName,
      objectNameSingular,
    });
    const recordPath = getAppPath(AppPath.RecordShowPage, {
      objectNameSingular,
      objectRecordId: recordId,
    });
    const isAlreadyOnRecord = isMatchingPathname(
      window.location.pathname,
      recordPath,
    );

    if (isAlreadyOnRecord && !isDefined(expandTabId)) {
      return null;
    }

    const tabId =
      expandTabId ??
      getRichTextSidePanelRecordTabId({
        tabs,
        fieldMetadataId,
        fieldName,
        objectNameSingular,
      });

    return {
      label: t`Expand record`,
      hasExpandShortcut: true,
      expand: () =>
        navigateToRecordPage({
          objectNameSingular,
          recordId,
          tabId: tabId ?? undefined,
        }),
    };
  };
