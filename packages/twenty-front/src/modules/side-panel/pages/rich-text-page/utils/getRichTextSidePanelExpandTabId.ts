import { StandardObjectNameSingular } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import { type PageLayoutTab } from '@/page-layout/types/PageLayoutTab';
import { getFieldWidgetEffectiveDisplayMode } from '@/page-layout/widgets/field/utils/getFieldWidgetEffectiveDisplayMode';
import { isFieldWidget } from '@/page-layout/widgets/field/utils/isFieldWidget';
import { FieldDisplayMode, WidgetType } from '~/generated-metadata/graphql';

const sortTabsByPosition = (tabs: PageLayoutTab[]): PageLayoutTab[] =>
  [...tabs].sort((left, right) => left.position - right.position);

const isActivityBodyField = ({
  objectNameSingular,
  fieldName,
}: {
  objectNameSingular: string;
  fieldName: string;
}): boolean =>
  (objectNameSingular === StandardObjectNameSingular.Note ||
    objectNameSingular === StandardObjectNameSingular.Task) &&
  fieldName === 'bodyV2';

export const getRichTextSidePanelExpandTabId = ({
  tabs,
  fieldMetadataId,
  fieldName,
  objectNameSingular,
}: {
  tabs: PageLayoutTab[];
  fieldMetadataId?: string;
  fieldName: string;
  objectNameSingular: string;
}): string | null => {
  const sortedTabs = sortTabsByPosition(tabs);

  if (isActivityBodyField({ objectNameSingular, fieldName })) {
    const richTextTab = sortedTabs.find((tab) =>
      tab.widgets.some((widget) => widget.type === WidgetType.FIELD_RICH_TEXT),
    );

    if (isDefined(richTextTab)) {
      return richTextTab.id;
    }
  }

  const editorTab = sortedTabs.find((tab) =>
    tab.widgets.some((widget) => {
      if (!isFieldWidget(widget)) {
        return false;
      }

      const matchesField =
        widget.configuration.fieldMetadataId === fieldMetadataId ||
        widget.configuration.fieldMetadataId === fieldName;

      return (
        matchesField &&
        getFieldWidgetEffectiveDisplayMode(widget.configuration) ===
          FieldDisplayMode.EDITOR
      );
    }),
  );

  return editorTab?.id ?? null;
};

export const getRichTextSidePanelRecordTabId = ({
  tabs,
  fieldMetadataId,
  fieldName,
  objectNameSingular,
}: {
  tabs: PageLayoutTab[];
  fieldMetadataId?: string;
  fieldName: string;
  objectNameSingular: string;
}): string | null => {
  const expandTabId = getRichTextSidePanelExpandTabId({
    tabs,
    fieldMetadataId,
    fieldName,
    objectNameSingular,
  });

  if (isDefined(expandTabId)) {
    return expandTabId;
  }

  const sortedTabs = sortTabsByPosition(tabs);
  const fieldsTab = sortedTabs.find((tab) =>
    tab.widgets.some((widget) => widget.type === WidgetType.FIELDS),
  );

  return fieldsTab?.id ?? sortedTabs[0]?.id ?? null;
};
