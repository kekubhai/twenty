import { StandardObjectNameSingular } from 'twenty-shared/types';

import { type PageLayoutTab } from '@/page-layout/types/PageLayoutTab';
import { type PageLayoutWidget } from '@/page-layout/types/PageLayoutWidget';
import {
  getRichTextSidePanelExpandTabId,
  getRichTextSidePanelRecordTabId,
} from '@/side-panel/pages/rich-text-page/utils/getRichTextSidePanelExpandTabId';
import {
  FieldDisplayMode,
  WidgetConfigurationType,
  WidgetType,
} from '~/generated-metadata/graphql';

const createTab = ({
  id,
  position,
  widgets,
}: {
  id: string;
  position: number;
  widgets: PageLayoutWidget[];
}): PageLayoutTab =>
  ({
    id,
    position,
    widgets,
    title: id,
    isActive: true,
  }) as PageLayoutTab;

const createWidget = (
  widget: Pick<PageLayoutWidget, 'type'> &
    Partial<Pick<PageLayoutWidget, 'configuration'>>,
): PageLayoutWidget => widget as PageLayoutWidget;

describe('getRichTextSidePanelExpandTabId', () => {
  it('returns the note rich text tab for the activity body field', () => {
    const tabs = [
      createTab({
        id: 'home-tab',
        position: 10,
        widgets: [createWidget({ type: WidgetType.FIELDS })],
      }),
      createTab({
        id: 'note-tab',
        position: 20,
        widgets: [createWidget({ type: WidgetType.FIELD_RICH_TEXT })],
      }),
    ];

    expect(
      getRichTextSidePanelExpandTabId({
        tabs,
        fieldName: 'bodyV2',
        objectNameSingular: StandardObjectNameSingular.Note,
      }),
    ).toBe('note-tab');
  });

  it('returns the field editor tab for a custom rich text field', () => {
    const tabs = [
      createTab({
        id: 'home-tab',
        position: 10,
        widgets: [createWidget({ type: WidgetType.FIELDS })],
      }),
      createTab({
        id: 'details-tab',
        position: 20,
        widgets: [
          createWidget({
            type: WidgetType.FIELD,
            configuration: {
              __typename: 'FieldConfiguration',
              configurationType: WidgetConfigurationType.FIELD,
              fieldMetadataId: 'description-field',
              fieldDisplayMode: FieldDisplayMode.EDITOR,
            },
          }),
        ],
      }),
    ];

    expect(
      getRichTextSidePanelExpandTabId({
        tabs,
        fieldMetadataId: 'description-field',
        fieldName: 'description',
        objectNameSingular: 'rocket',
      }),
    ).toBe('details-tab');
  });

  it('ignores a field widget that is not in editor mode', () => {
    const tabs = [
      createTab({
        id: 'home-tab',
        position: 10,
        widgets: [
          createWidget({
            type: WidgetType.FIELD,
            configuration: {
              __typename: 'FieldConfiguration',
              configurationType: WidgetConfigurationType.FIELD,
              fieldMetadataId: 'description-field',
              fieldDisplayMode: FieldDisplayMode.FIELD,
            },
          }),
        ],
      }),
    ];

    expect(
      getRichTextSidePanelExpandTabId({
        tabs,
        fieldMetadataId: 'description-field',
        fieldName: 'description',
        objectNameSingular: 'rocket',
      }),
    ).toBeNull();
  });
});

describe('getRichTextSidePanelRecordTabId', () => {
  it('falls back to the fields tab when no larger editor exists', () => {
    const tabs = [
      createTab({
        id: 'timeline-tab',
        position: 20,
        widgets: [createWidget({ type: WidgetType.TIMELINE })],
      }),
      createTab({
        id: 'home-tab',
        position: 10,
        widgets: [createWidget({ type: WidgetType.FIELDS })],
      }),
    ];

    expect(
      getRichTextSidePanelRecordTabId({
        tabs,
        fieldMetadataId: 'description-field',
        fieldName: 'description',
        objectNameSingular: 'rocket',
      }),
    ).toBe('home-tab');
  });
});
