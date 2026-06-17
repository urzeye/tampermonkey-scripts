// ==UserScript==
// @name         gemini-helper
// @name:zh-cn Gemini Helper
// @name:zh-tw Gemini Helper
// @name:en      Gemini Helper
// @name:ja      Gemini Helper
// @name:ko      Gemini 도우미
// @name:de      Gemini Helfer
// @name:fr      Gemini Helper
// @name:es      Gemini Helper
// @name:pt      Gemini Helper
// @name:ru      Gemini Помощник
// @namespace    http://tampermonkey.net/
// @version      999.0.1
// @description Gemini Assistant: session management and export, conversation outline, prompt word management, tab page enhancement (status/privacy mode/notification), reading history and recovery, two-way/manual anchor point, picture watermark removal, bold repair, formula/table copy, model lock, page beautification, theme switching, smart dark mode (adapted to Gemini Standard Edition/Enterprise Edition)
// @description:zh-cn Gemini Assistant: session management and export, conversation outline, prompt word management, tab page enhancement (status/privacy mode/notification), reading history and recovery, two-way/manual anchor point, image watermark removal, bold repair, formula/table copy, model lock, page beautification, theme switching, smart dark mode (adapted to Gemini Standard Edition/Enterprise Edition)
// @description:zh-tw Gemini Helper: Conversation management & export, outline navigation, prompt management, tab enhancements (status/privacy/notification), reading history & restore, bidirectional/manual anchor, image watermark removal, bold fix, formula/table copy, model lock, page beautification, theme toggle, smart dark mode (Gemini/Gemini Enterprise)
// @description:en Gemini Helper: Conversation management & export, outline navigation, prompt management, tab enhancements (status/privacy/notification), reading history & restore, bidirectional/manual anchor, image watermark removal, bold fix, formula/table copy, model lock, page beautification, theme toggle, smart dark mode (Gemini/Gemini Enterprise)
// @description:ja Gemini Helper: Conversation management & export, outline navigation, prompt management, tab enhancements (status/privacy/notification), reading history & restore, bidirectional/manual anchor, image watermark removal, bold fix, formula/table copy, model lock, page beautification, theme toggle, smart dark mode (Gemini/Gemini Enterprise)
// @description:ko Gemini 도우미: 대화 관리 및 내보내기, 개요 탐색, 프롬프트 관리, 탭 향상(상태/개인정보/알림), 읽기 기록 및 복원, 양방향/수동 앵커, 이미지 워터마크 제거, 굵게 수정, 수식/표 복사, 모델 잠금, 페이지 미화, 테마 전환, 스마트 다크 모드(Gemini/Gemini Enterprise 지원)
// @description:de Gemini Helfer: Konversationsverwaltung & Export, Gliederungsnavigation, Prompt-Verwaltung, Tab-Erweiterungen (Status/Datenschutz/Benachrichtigung), Leseverlauf & Wiederherstellung, bidirektionaler/manueller Anker, Bildwasserzeichen-Entfernung, Fettschrift-Fix, Formel/Tabellen-Kopie, Modellsperre, Seitenverschönerung, Theme-Wechsel, Smart Dark Mode (Gemini/Gemini Enterprise)
// @description:fr Gemini Helper : Gestion et export des conversations, navigation par plan, gestion des prompts, améliorations des onglets (statut/confidentialité/notification), historique de lecture et restauration, ancre bidirectionnelle/manuelle, suppression du filigrane, correction du gras, copie formule/tableau, verrouillage de modèle, embellissement de page, changement de thème, mode sombre intelligent (Gemini/Gemini Enterprise)
// @description:es Gemini Helper: Gestión y exportación de conversaciones, navegación por esquema, gestión de prompts, mejoras de pestañas (estado/privacidad/notificación), historial de lectura y restauración, ancla bidireccional/manual, eliminación de marca de agua, corrección de negritas, copia de fórmulas/tablas, bloqueo de modelo, embellecimiento de página, cambio de tema, modo oscuro inteligente (Gemini/Gemini Enterprise)
// @description:pt Gemini Helper: Gerenciamento e exportação de conversas, navegação por esboço, gerenciamento de prompts, melhorias de abas (status/privacidade/notificação), histórico de leitura e restauração, âncora bidirecional/manual, remoção de marca d'água, correção de negrito, cópia de fórmulas/tabelas, bloqueio de modelo, embelezamento de página, alternância de tema, modo escuro inteligente (Gemini/Gemini Enterprise)
// @description:ru Gemini Помощник: Управление и экспорт диалогов, навигация по структуре, управление промптами, улучшения вкладок (статус/конфиденциальность/уведомления), история чтения и восстановление, двунаправленный/ручной якорь, удаление водяных знаков, исправление жирного текста, копирование формул/таблиц, блокировка модели, украшение страницы, переключение темы, умный тёмный режим (Gemini/Gemini Enterprise)
// @author       urzeye
// @homepage     https://github.com/urzeye
// @note Refer to https://linux.do/t/topic/925110 for code and UI layout expansion implementation
// @match        https://gemini.google.com/*
// @match        https://business.gemini.google/*
// @icon         https://raw.githubusercontent.com/gist/urzeye/8d1d3afbbcd0193dbc8a2019b1ba54d3/raw/f7113d329a259963ed1b1ab8cb981e8f635d4cea/gemini.svg
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_notification
// @grant        GM_xmlhttpRequest
// @grant        window.focus
// @grant        window.onurlchange
// @connect      v0.app
// @connect      googleusercontent.com
// @run-at       document-idle
// @noframes
// @supportURL   https://github.com/urzeye/tampermonkey-scripts/issues
// @homepageURL  https://github.com/urzeye/tampermonkey-scripts
// @require      https://update.greasyfork.org/scripts/559089/1714656/background-keep-alive.js
// @require      https://update.greasyfork.org/scripts/559176/1722655/domToolkit.js
// @license      GPL-3.0-or-later
// @downloadURL https://update.greasyfork.org/scripts/558318/gemini-helper.user.js
// @updateURL https://update.greasyfork.org/scripts/558318/gemini-helper.meta.js
// ==/UserScript==

(function () {
    'use strict';

    // Prevent execution in iframe (scenarios such as graphic and text mode)
    if (window.top !== window.self) {
        return;
    }

    // Prevent repeated initialization
    if (window.geminiHelperInitialized) {
        return;
    }
    window.geminiHelperInitialized = true;

    // ==================== Settings and multi-language ====================

    const SETTING_KEYS = {
        CLEAR_TEXTAREA_ON_SEND: 'gemini_business_clear_on_send',
        LANGUAGE: 'gemini_language',
        PAGE_WIDTH: 'gemini_page_width',
        OUTLINE: 'gemini_outline_settings',
        TAB_ORDER: 'gemini_tab_order',
        MODEL_LOCK: 'gemini_model_lock',
        PROMPTS_SETTINGS: 'gemini_prompts_settings',
        READING_HISTORY: 'gemini_reading_history_settings',
        TAB_SETTINGS: 'gemini_tab_settings',
        CONVERSATIONS: 'gemini_conversations',
        CONVERSATIONS_SETTINGS: 'gemini_conversations_settings',
        DEFAULT_PANEL_STATE: 'gemini_default_panel_state',
        AUTO_HIDE_PANEL: 'gemini_default_auto_hide',
        THEME_MODE: 'gemini_theme_mode', // 'light' | 'dark' | null
        COLLAPSED_BUTTONS_ORDER: 'gemini_collapsed_buttons_order',
        MARKDOWN_FIX: 'gemini_markdown_fix',
    };

    //Default tab order
    const DEFAULT_TAB_ORDER = ['prompts', 'outline', 'conversations'];
    const DEFAULT_PROMPTS_SETTINGS = { enabled: true };
    const DEFAULT_READING_HISTORY_SETTINGS = {
        persistence: true,
        autoRestore: false,
        cleanupDays: 30,
    };
    const DEFAULT_TAB_SETTINGS = {
        openInNewTab: true, // Open a new conversation in a new tab
        autoRenameTab: true, // Automatically rename tabs
        renameInterval: 3, // Detection frequency (seconds)
        showStatus: true, // Show build status icon (⏳/✅)
        showNotification: true, //Send desktop notification
        notificationSound: false, // notification sound (off by default)
        notificationVolume: 0.5, // notification sound volume (0.1-1.0)
        notifyWhenFocused: true, // Also notify when in the foreground (closed by default)
        autoFocus: false, // Automatically put the window on top after the generation is completed
        privacyMode: false, // privacy mode
        privacyTitle: 'Google', // Disguised title in privacy mode
        titleFormat: '{status}{title}-{model}', // Custom title format, supports {status}, {title}, {model}
        smartEnter: true, // Queue Enter key and auto-submit once upload completes
        showScrollBtn: true, // Show floating scroll to bottom button
        hideDisclaimer: true, // Hide footer disclaimer
        pasteFocusFix: true, // Aggressively focus input box after image paste
    };

    //Default session data structure
    const DEFAULT_CONVERSATION_DATA = {
        folders: [{ id: 'inbox', name: '📥 Inbox', icon: '📥', isDefault: true }],
        tags: [], // tag definition array { id, name, color }
        conversations: {}, //Conversation data, key is conversationId
        lastUsedFolderId: 'inbox',
    };

    // Markdown rendering repair settings
    const DEFAULT_MARKDOWN_FIX_SETTINGS = {
        enabled: true, // Enabled by default (only effective in Gemini regular version)
    };

    //Default label color (30 colors - Chinese traditional color selection - optimized contrast)
    const TAG_COLORS = [
        '#ff461f', // Zhu
        '#e35c64', // Taoyao
        '#db5a6b', // Begonia Red
        '#f2481b', // pomegranate red
        '#9d2933', // Rouge
        '#ffa631', // apricot yellow
        '#d6a01d', // Turmeric
        '#f0c239', // gold
        '#d9b611', // Autumn color
        '#8cc540', // Liulu
        '#0eb83a', // green
        '#227d51', // official green
        '#789262', // Zhuqing
        '#29b7cb', // lake blue
        '#177cb0', // indigo
        '#1685a9', // Shi Qing
        '#4b5cc4', // sapphire blue
        '#2e4e7e', // navy blue
        '#b088d1', // lilac
        '#b359ab', // Xue Qing
        '#8d4bbb', // violet
        '#4c221b', // rosewood
        '#a88462', // camel
        '#ca6924', // Amber
        '#845a33', // ocher
        '#75878a', // pale color
        '#57c3c2', // Tianshui Bi
        '#ce97a8', // Ouhe
        '#5d513c', // ink gray
        '#9b95c9', // Periwinkle
    ];

    // Tab definition (for rendering and display)
    const TAB_DEFINITIONS = {
        prompts: { id: 'prompts', labelKey: 'tabPrompts', icon: '✏️' },
        outline: { id: 'outline', labelKey: 'tabOutline', icon: '📋' },
        conversations: { id: 'conversations', labelKey: 'tabConversations', icon: '💬' },
        settings: { id: 'settings', labelKey: 'tabSettings', icon: '⚙️' },
    };

    // Collapse panel button definition
    // isPanelOnly: true means it will only be displayed when the panel is folded, false means it will always be displayed.
    const COLLAPSED_BUTTON_DEFS = {
        scrollTop: { icon: '⬆', labelKey: 'scrollTop', canToggle: false, isPanelOnly: false },
        panel: { icon: '✨', labelKey: 'panelTitle', canToggle: false, isPanelOnly: true },
        anchor: { icon: '⚓', labelKey: 'showCollapsedAnchorLabel', canToggle: true, isPanelOnly: true },
        theme: { icon: '☀', labelKey: 'showCollapsedThemeLabel', canToggle: true, isPanelOnly: true },
        manualAnchor: { icon: '📍', labelKey: 'manualAnchorLabel', canToggle: true, isPanelOnly: false, isGroup: true },
        scrollBottom: { icon: '⬇', labelKey: 'scrollBottom', canToggle: false, isPanelOnly: false },
    };
    const DEFAULT_COLLAPSED_BUTTONS_ORDER = [
        { id: 'scrollTop', enabled: true },
        { id: 'panel', enabled: true },
        { id: 'anchor', enabled: true },
        { id: 'theme', enabled: true },
        { id: 'manualAnchor', enabled: true },
        { id: 'scrollBottom', enabled: true },
    ];

    const I18N = {
        'zh-CN': {
            panelTitle: 'Gemini Assistant',
            tabPrompts: 'prompt word',
            tabSettings: 'Settings',
            searchPlaceholder: 'Search prompt word...',
            addPrompt: 'Add new prompt word',
            allCategory: 'all',
            uncategorized: 'Uncategorized',
            manageCategory: '⚙ MANAGEMENT',
            currentPrompt: 'Current prompt word:',
            scrollTop: 'top',
            scrollBottom: 'Bottom',
            refresh: 'refresh',
            collapse: 'collapse',
            edit: 'edit',
            delete: 'delete',
            copy: 'copy',
            drag: 'drag',
            save: 'save',
            cancel: 'cancel',
            add: 'Add',
            anchorPoint: 'anchor point',
            updateAnchor: 'Update anchor',
            title: 'title',
            category: 'category',
            categoryPlaceholder: 'For example: programming, translation',
            content: 'Prompt word content',
            editPrompt: 'Edit prompt word',
            addNewPrompt: 'Add new prompt word',
            fillTitleContent: 'Please fill in the title and content',
            promptUpdated: 'The prompt word has been updated',
            promptAdded: 'Prompt word has been added',
            deleted: 'deleted',
            copied: 'Copied to clipboard',
            cleared: 'cleared content',
            refreshed: 'Refreshed',
            orderUpdated: 'Sort updated',
            inserted: 'Prompt word has been inserted',
            scrolling: 'The page is scrolling, please wait...',
            noTextarea: 'Input box not found, please click the input box and try again',

            confirmDelete: 'Are you sure to delete?',
            scrollContainerNotFound: 'Scroll container not found',
            noPrompts: 'No prompt words',
            inboxName: 'Inbox',
            imageProcessingFailed: 'Image processing failed, the original link will be used to export',
            copyFailed: 'Copy failed',
            autoThemeFailed: 'Automatically switching the theme failed, please try to switch manually in the web page settings',
            noReadingAnchor: 'No reading anchor (click the top/bottom button to automatically generate)',
            promptScrolling: 'The page is scrolling, please select the prompt word again later',
            batchMoveSuccess: '{count} sessions have been moved to {folder}',
            batchDeleteSuccess: '{count} sessions have been deleted',
            categoryRenamedSuccess: 'The category has been renamed to "{newName}"',
            categoryDeletedSuccess: 'Category "{name}" has been deleted',
            // Settings panel
            settingsTitle: 'General settings',
            panelSettingsTitle: 'Panel Settings',
            clearOnSendLabel: 'Automatically repair Chinese input after sending',
            clearOnSendDesc: 'Insert zero-width characters after sending the message to fix the problem of inputting the first letter next time (Gemini Business only)',
            settingOn: 'on',
            settingOff: 'off',
            //Model lock
            modelLockTitle: 'Model lock',
            modelLockLabel: 'Automatically lock model',
            modelLockDesc: 'Automatically switch to the specified model after entering the page',
            modelKeywordLabel: 'Model Keyword',
            modelKeywordPlaceholder: 'For example: 3 Pro',
            modelKeywordDesc: 'Used to match the target model name',
            // Classification management
            categoryManage: 'Category Management',
            categoryEmpty: 'No category yet, a category will be automatically created when adding prompt words',
            rename: 'rename',
            newCategoryName: 'Please enter a new category name:',
            categoryRenamed: 'Category has been renamed',
            confirmDeleteCategory: 'Are you sure you want to delete this category? The associated prompt words will be moved to "Uncategorized"',
            categoryDeleted: 'Category deleted',
            // language settings
            languageLabel: 'interface language',
            languageDesc: 'Set the panel display language, effective immediately',
            languageAuto: 'Follow the system',
            languageZhCN: 'Simplified Chinese',
            languageZhTW: 'Traditional Chinese',
            languageEn: 'English',
            // Page width settings
            pageWidthLabel: 'Page width',
            pageWidthDesc: 'Adjust the width of the chat page, effective immediately',
            enablePageWidth: 'Enable page widening',
            widthValue: 'width value',
            widthUnit: 'unit',
            unitPx: 'pixel (px)',
            unitPercent: 'Percent (%)',
            //Tab settings
            tabSettingsTitle: 'Tab settings',
            openNewTabLabel: 'Open a new conversation in a new tab',
            openNewTabDesc: 'Add a button at the top of the panel and click it to open a new conversation in a new tab',
            newTabTooltip: 'Open conversation in new tab',
            autoRenameTabLabel: 'Automatically rename tab',
            autoRenameTabDesc: 'Change the browser tab name to the current conversation name',
            renameIntervalLabel: 'Detection frequency',
            renameIntervalDesc: 'Interval time to detect changes in conversation name',
            secondsSuffix: 'seconds',
            showStatusLabel: 'Show generation status',
            toggleTheme: 'Switch light/dark theme',
            //Panel settings
            showStatusDesc: 'Show the build status icon (⏳/✅) in the tab title',
            showNotificationLabel: 'Send desktop notification',
            showNotificationDesc: 'Send system notification when generation is completed',
            notificationSoundLabel: 'Notification Sound',
            notificationSoundDesc: 'Play a prompt sound when the generation is completed',
            notificationVolumeLabel: 'Voice volume',
            notifyWhenFocusedLabel: 'Also notify when in the foreground',
            notifyWhenFocusedDesc: 'Send a notification when the current page is visible, not just in the background',
            autoFocusLabel: 'Automatic window on top',
            autoFocusDesc: 'Automatically bring the window back to the foreground when the generation is completed',
            privacyModeLabel: 'privacy mode',
            privacyModeDesc: 'Hide the real conversation title and display the disguised title (double-click the panel title to quickly switch)',
            privacyTitleLabel: 'Disguise title',
            privacyTitlePlaceholder: 'Such as: Google, work documents',
            titleFormatLabel: 'Title format',
            titleFormatDesc: 'Custom title format, supports placeholders: {status}, {title}, {model}',
            notificationTitle: '✅ {site} generation completed',
            notificationBody: 'Click to view results',
            //outline function
            tabOutline: 'outline',
            outlineEmpty: 'No outline content yet',
            outlineRefresh: 'Refresh',
            outlineSettings: 'Outline Settings',
            enableOutline: 'Enable outline',
            outlineMaxLevel: 'Show title level',
            outlineLevelAll: 'All (Level 1-6)',
            outlineLevel1: 'Level 1 only',
            outlineLevel2: 'To level 2',
            outlineLevel3: 'To level 3',
            refreshPrompts: 'Refresh prompt word',
            refreshOutline: 'Refresh outline',
            refreshSettings: 'Refresh settings',
            jumpToAnchor: 'Return to the position before jump',
            anchorUpdated: 'Anchor point has been updated',
            // Outline advanced toolbar
            outlineScrollBottom: 'Scroll to the bottom',
            outlineScrollTop: 'Scroll to top',
            outlineExpandAll: 'Expand all',
            outlineCollapseAll: 'Collapse all',
            outlineLocateCurrent: 'Locate to current location',
            outlineSearch: 'Search outline...',
            outlineSearchResult: 'results',
            outlineLevelHint: 'level title',
            //Tab order setting
            tabOrderSettings: 'Interface layout',
            tabOrderDesc: 'Adjust the display order of panel Tabs',
            moveUp: 'Move up',
            moveDown: 'Move down',
            //Read navigation settings
            readingNavigationSettings: 'Reading Navigation',
            readingHistorySettings: 'Reading History',
            readingHistoryPersistence: 'Enable reading history',
            readingHistoryPersistenceDesc: 'Automatically record the reading position and restore it the next time you open it',
            autoRestore: 'Automatic jump',
            autoRestoreDesc: 'Automatically jump to the last location when opening the page',
            readingHistoryCleanup: 'History retention time',
            readingHistoryCleanupDesc: 'Only keep the reading progress of the last few days (-1 is permanent)',
            daysSuffix: 'day',
            cleanupInfinite: 'permanent',
            restoredPosition: 'The last reading position has been restored',
            cleanupDone: 'Expired data has been cleaned',
            // Advanced outline settings
            outlineAutoUpdateLabel: 'Automatically update outline during conversation',
            outlineAutoUpdateDesc: 'Automatically refresh the directory structure when AI generates content',
            outlineUpdateIntervalLabel: 'Update detection interval (seconds)',
            outlineShowUserQueries: 'Show user questions',
            outlineShowUserQueriesTooltip: 'Show user questions',
            outlineOnlyUserQueries: 'Question',
            outlineIntervalUpdated: 'The interval has been set to {val} seconds',
            outlineSyncScrollLabel: 'Synchronized scrolling',
            outlineSyncScrollDesc: 'Automatically highlight the corresponding outline items when the page scrolls',
            // Page display settings
            pageDisplaySettings: 'Page display',
            // Other settings
            otherSettingsTitle: 'Other Settings',
            showCollapsedAnchorLabel: 'anchor',
            showCollapsedAnchorDesc: 'When the panel is collapsed, display the anchor button in the side floating bar',
            showCollapsedThemeLabel: 'theme',
            showCollapsedThemeDesc: 'When the panel is collapsed, display the theme switching button in the side floating bar',
            collapsedButtonsOrderDesc: 'Adjust the display order of collapsed panel buttons',
            preventAutoScrollLabel: 'Prevent automatic scrolling',
            preventAutoScrollDesc: 'When AI generates long content, prevent the page from automatically scrolling to the bottom to facilitate reading the above',
            markdownFixLabel: 'Markdown bold repair',
            markdownFixDesc: 'Fix incorrectly rendered **bold** syntax in Gemini responses',
            //Interface layout switch
            defaultPanelStateLabel: 'Default display panel',
            defaultPanelStateDesc: 'The panel remains expanded by default after refreshing the page',
            autoHidePanelLabel: 'Automatically hide the panel',
            autoHidePanelDesc: 'Automatically hide when clicking outside the panel (such as the left sidebar, chat area, input box)',

            //Interface layout switch
            disableOutline: 'Disable outline',
            togglePrompts: 'Enable/disable prompt words',
            toggleConversations: 'Enable/Disable Conversations',
            // Session function
            tabConversations: 'Conversations',
            conversationsEmpty: 'No conversation data yet',
            conversationsEmptyHint: 'Click the sync button above to import conversations from the sidebar',
            conversationsSync: 'Sync conversations',
            conversationsSyncing: 'Synchronizing...',
            conversationsSynced: 'Synchronization completed',
            conversationsAddFolder: 'New folder',
            conversationsRename: 'rename',
            conversationsDelete: 'Delete',
            conversationsDeleteConfirm: 'Are you sure you want to delete this folder? Conversations there will be moved to your inbox. ',
            conversationsFolderCreated: 'Folder created',
            conversationsFolderRenamed: 'The folder has been renamed',
            conversationsFolderDeleted: 'Folder deleted',
            conversationsCannotDeleteDefault: 'Cannot delete default folder',
            conversationsIcon: 'icon',
            conversationsFolderName: 'name',
            conversationsFolderNamePlaceholder: 'Enter folder name',
            confirm: 'OK',
            conversationsSyncEmpty: 'Conversation not found',
            conversationsSyncNoChange: 'No new conversations',
            conversationsLocate: 'Locate the current conversation',
            conversationsLocateSuccess: 'The current conversation has been located',
            conversationsLocateNotFound: 'The current conversation is not included and is being synchronized...',
            conversationsLocateNewChat: 'This is a new conversation and has not been saved yet',
            conversationsLocateSyncFailed: 'The conversation was not found after synchronization',
            justNow: 'just',
            minutesAgo: 'minutes ago',
            hoursAgo: 'hours ago',
            daysAgo: 'days ago',
            conversationsSelectFolder: 'Select the synchronization target folder',
            conversationsMoveTo: 'Move to...',
            conversationsMoved: 'Moved to',
            conversationsSyncDeleteTitle: 'Sync delete',
            conversationsSyncDeleteMsg: 'It has been detected that {count} conversations have been deleted in the cloud. Do you want to delete local records simultaneously? ',
            conversationsDeleted: 'Deleted',
            //Session settings
            conversationsSettingsTitle: 'Conversation Settings',
            conversationsSyncUnpinLabel: 'Unpin when updated during synchronization',
            conversationsSyncUnpinDesc: 'During synchronization, unpin conversations that are not pinned on the cloud to the top locally',
            folderRainbowLabel: 'Folder rainbow color',
            folderRainbowDesc: 'Assign a different background color to each folder and use a unified solid color after closing',
            conversationsSyncDeleteLabel: 'Synchronically delete the cloud when deleting',
            conversationsSyncDeleteDesc: 'When deleting local conversation records, delete them from {site} cloud at the same time',
            conversationsSyncRenameLabel: 'Sync to cloud when renaming',
            conversationsSyncRenameDesc: 'When modifying the conversation title, update the title in the {site} sidebar',
            conversationsCustomIcon: 'Custom icon',
            batchSelected: '{n} selected',
            batchMove: 'Move',
            batchDelete: 'Delete',
            batchExit: 'Exit',
            batchExport: 'Export',
            exportToMarkdown: 'Markdown',
            exportToJSON: 'JSON',
            exportLoading: 'Loading conversation history...',
            exportSuccess: 'Export successful',
            exportFailed: 'Export failed',
            exportNoContent: 'Conversation content not found',
            copySuccess: 'Copied to clipboard',
            exportNeedOpenFirst: 'Please open the session to be exported first',
            exportUserLabel: 'user',
            exportMetaTitle: 'Export information',
            exportMetaConvTitle: 'Session title',
            exportMetaTime: 'Export time',
            exportMetaSource: 'source',
            exportNotSupported: 'The current site does not support export',
            exportToTXT: 'TXT',
            exportMetaUrl: 'Link',
            exportToClipboard: 'Copy Markdown',
            conversationsRefresh: 'Refresh conversation list',
            conversationsSearchPlaceholder: 'Search conversations...',
            conversationsSearchResult: 'results',
            conversationsNoSearchResult: 'No matching result found',
            conversationsSetTags: 'Set Tags',
            conversationsNewTag: 'New tag',
            conversationsTagName: 'tag name',
            conversationsTagColor: 'Tag color',
            conversationsFilterByTags: 'Filter by tags',
            conversationsClearTags: 'Clear filters',
            conversationsTagCreated: 'Tag has been created',
            conversationsTagUpdated: 'Tag has been updated',
            conversationsTagDeleted: 'Tag has been deleted',
            conversationsTagExists: 'Tag name already exists',
            conversationsUpdateTag: 'Update tag',
            conversationsNoTags: 'No tags yet',
            conversationsManageTags: 'Manage tags',
            conversationsPin: 'Pin 📌',
            conversationsUnpin: 'Unpin',
            conversationsPinned: 'Pinned',
            conversationsUnpinned: 'Unpinned',
            conversationsFilterPinned: 'Filter pinned',
            conversationsClearAll: 'Clear all filters',
            conversationsBatchMode: 'Batch operation',
            //History loading
            loadingHistory: 'Loading history...',
            historyLoaded: 'History loading completed',
            stopLoading: 'Stop loading',
            loadingHint: 'Keep the page still, it will automatically stay at the top when completed',
            // edge adsorption
            edgeSnapHideLabel: 'Edge snapping hide',
            edgeSnapHideDesc: 'Automatically hide when dragging the panel to the edge of the screen and display it on hover',
            // Manual anchor point
            setAnchor: 'Set anchor point',
            setAnchorToast: 'Anchor point has been set',
            backToAnchor: 'Return to anchor point',
            noAnchor: 'No anchor yet',
            clearAnchor: 'Clear anchor point',
            clearAnchorToast: 'Anchor point cleared',
            manualAnchorLabel: 'Manual anchor',
            manualAnchorDesc: 'Show manual anchor button on shortcut toolbar',
            // watermark removal
            watermarkRemovalLabel: 'Remove image watermark',
            watermarkRemovalDesc: 'Automatically remove NanoBanana watermarks from images generated by Gemini AI',
            watermarkProcessing: 'Processing pictures...',
            watermarkProcessed: 'Watermark has been removed',
            watermarkFailed: 'Processing failed',
            //Content settings
            contentExportSettingsTitle: 'Content Settings',
            exportImagesToBase64Label: 'Convert images to Base64 when exporting',
            exportImagesToBase64Desc: 'Convert the images in the conversation to Base64 encoding and embed them in Markdown for offline viewing',
            formulaCopyLabel: 'Double-click to copy formula',
            formulaCopyDesc: 'Double-click the mathematical formula to copy the LaTeX source code (Gemini Standard Edition only)',
            formulaCopied: 'Formula has been copied',
            formulaDelimiterLabel: 'Add delimiter when copying',
            formulaDelimiterDesc: 'Automatically add $ or $$ delimiter according to formula type',
            tableCopyLabel: 'Table copy Markdown',
            tableCopyDesc: 'Add a copy button in the upper right corner of the table to directly copy the Markdown format',
            tableCopied: 'Table has been copied',
        },
        'zh-TW': {
            panelTitle: 'Gemini Assistant',
            tabPrompts: 'prompt word',
            tabSettings: 'Settings',
            searchPlaceholder: 'Search prompt word...',
            addPrompt: 'Add prompt word',
            allCategory: 'all',
            uncategorized: 'Uncategorized',
            manageCategory: '⚙ MANAGEMENT',
            currentPrompt: 'Current prompt word:',
            scrollTop: 'top',
            scrollBottom: 'Bottom',
            refresh: 'refresh',
            collapse: 'collapse',
            edit: 'edit',
            delete: 'delete',
            copy: 'copy',
            drag: 'drag',
            save: 'save',
            cancel: 'cancel',
            add: 'New',
            title: 'title',
            category: 'category',
            categoryPlaceholder: 'Example: Programming, Translation',
            content: 'Prompt word content',
            editPrompt: 'Edit prompt word',
            addNewPrompt: 'Add new prompt word',
            fillTitleContent: 'Please fill in the title and content',
            promptUpdated: 'The prompt word has been updated',
            promptAdded: 'The prompt word has been added',
            deleted: 'deleted',
            copied: 'Copied to clipboard',
            cleared: 'cleared content',
            refreshed: 'Refreshed',
            orderUpdated: 'Sort updated',
            inserted: 'Prompt word has been inserted',
            scrolling: 'The page is scrolling, please wait...',
            noTextarea: 'Input box not found, please click the input box and try again',

            confirmDelete: 'Are you sure to delete?',
            scrollContainerNotFound: 'Scroll container not found',
            noPrompts: 'No prompt words',
            inboxName: 'Inbox',
            imageProcessingFailed: 'Image processing failed, the original link will be used to export',
            copyFailed: 'Copy failed',
            autoThemeFailed: 'Automatically switching the theme failed, please try to switch manually in the web page settings',
            noReadingAnchor: 'No reading anchor (click the top/bottom button to automatically generate)',
            promptScrolling: 'The page is scrolling, please select the prompt word again later',
            batchMoveSuccess: '{count} sessions have been moved to {folder}',
            batchDeleteSuccess: '{count} sessions have been deleted',
            categoryRenamedSuccess: 'The category has been renamed to "{newName}"',
            categoryDeletedSuccess: 'Category "{name}" has been deleted',
            // Settings panel
            settingsTitle: 'General settings',
            panelSettingsTitle: 'Panel Settings',
            clearOnSendLabel: 'Automatically repair Chinese input after sending',
            clearOnSendDesc: 'Insert zero-width characters after sending the message to fix the problem of inputting the first letter next time (Gemini Business only)',
            settingOn: 'on',
            settingOff: 'off',
            //Model lock
            modelLockTitle: 'Model lock',
            modelLockLabel: 'Automatically lock model',
            modelLockDesc: 'Automatically switch to the specified model after entering the page',
            modelKeywordLabel: 'Model Keyword',
            modelKeywordPlaceholder: 'For example: 3 Pro',
            modelKeywordDesc: 'Used to match the target model name',
            // Classification management
            categoryManage: 'Category Management',
            categoryEmpty: 'There is no category yet, a category will be automatically created when new prompt words are added',
            rename: 'rename',
            newCategoryName: 'Please enter a new category name:',
            categoryRenamed: 'Category has been renamed',
            confirmDeleteCategory: 'Are you sure you want to delete this category? The associated prompt words will be moved to "Uncategorized"',
            categoryDeleted: 'Category deleted',
            // language settings
            languageLabel: 'interface language',
            languageDesc: 'Set the panel display language, effective immediately',
            languageAuto: 'Follow the system',
            languageZhCN: 'Simplified Chinese',
            languageZhTW: 'Traditional Chinese',
            languageEn: 'English',
            // Page width settings
            pageWidthLabel: 'Page width',
            pageWidthDesc: 'Adjust the width of the chat page, effective immediately',
            enablePageWidth: 'Enable page widening',
            widthValue: 'width value',
            widthUnit: 'unit',
            unitPx: 'pixel (px)',
            unitPercent: 'Percent (%)',
            //Tab settings
            tabSettingsTitle: 'Tab settings',
            openNewTabLabel: 'New tab opens new conversation',
            openNewTabDesc: 'Add a new button at the top of the panel and click it to open a new conversation in a new tab',
            newTabTooltip: 'Open conversation in new tab',
            autoRenameTabLabel: 'Automatically rename tab',
            autoRenameTabDesc: 'Change the browser tab name to the current conversation name',
            renameIntervalLabel: 'Detection frequency',
            renameIntervalDesc: 'Interval time to detect changes in conversation name',
            secondsSuffix: 'seconds',
            showStatusLabel: 'Show generation status',
            showStatusDesc: 'Show the generation status icon in the tab title (⏳/✅)',
            showNotificationLabel: 'Send desktop notification',
            showNotificationDesc: 'Send system notification when generation is completed',
            notificationSoundLabel: 'Notification Sound',
            notificationSoundDesc: 'Play a prompt sound when the generation is completed',
            notificationVolumeLabel: 'Voice volume',
            notifyWhenFocusedLabel: 'Also notify when in the foreground',
            notifyWhenFocusedDesc: 'Send a notification when the current page is visible, not just in the background',
            autoFocusLabel: 'Automatic window on top',
            autoFocusDesc: 'Automatically bring the window back to the foreground when the generation is completed',
            privacyModeLabel: 'privacy mode',
            privacyModeDesc: 'Hide the real conversation title and display the disguised title (double-click the panel title to quickly switch)',
            privacyTitleLabel: 'Disguise title',
            privacyTitlePlaceholder: 'Such as: Google, work documents',
            titleFormatLabel: 'Title format',
            titleFormatDesc: 'Customized title format, supports placeholders: {status}, {title}, {model}',
            notificationTitle: '✅ {site} generation completed',
            notificationBody: 'Click to view results',
            //outline function
            tabOutline: 'Outline',
            outlineEmpty: 'No outline content yet',
            outlineRefresh: 'Refresh',
            outlineSettings: 'Outline Settings',
            enableOutline: 'Enable outline',
            outlineMaxLevel: 'Show title level',
            outlineLevelAll: 'All (Level 1-6)',
            outlineLevel1: 'Level 1 only',
            outlineLevel2: 'To level 2',
            outlineLevel3: 'To level 3',
            // Refresh button prompt
            refreshPrompts: 'Refresh prompt word',
            refreshOutline: 'Refresh outline',
            refreshSettings: 'Refresh settings',
            jumpToAnchor: 'Return to the position before jump',
            // Outline advanced toolbar
            outlineScrollBottom: 'Scroll to the bottom',
            outlineScrollTop: 'Scroll to top',
            outlineExpandAll: 'Expand all',
            outlineCollapseAll: 'Collapse all',
            outlineLocateCurrent: 'Locate to current location',
            outlineSearch: 'Search outline...',
            outlineSearchResult: 'results',
            outlineLevelHint: 'level title',
            //Tab order setting
            tabOrderSettings: 'Interface layout',
            tabOrderDesc: 'Adjust the display order of panel Tabs',
            moveUp: 'Move up',
            moveDown: 'Move down',
            //Read navigation settings
            readingNavigationSettings: 'Reading Navigation',
            readingHistorySettings: 'Reading History',
            readingHistoryPersistence: 'Enable reading history',
            readingHistoryPersistenceDesc: 'Automatically record the reading position and restore it the next time it is turned on',
            autoRestore: 'Automatic jump',
            autoRestoreDesc: 'Automatically jump to the last location when opening the page',
            readingHistoryCleanup: 'History retention time',
            readingHistoryCleanupDesc: 'Only keep the reading progress of the last few days (-1 is permanent)',
            daysSuffix: 'day',
            cleanupInfinite: 'permanent',
            restoredPosition: 'The last reading position has been restored',
            cleanupDone: 'Expired data has been cleaned',
            // Advanced outline settings
            outlineAutoUpdateLabel: 'Automatically update outline during conversation',
            outlineAutoUpdateDesc: 'Automatically refresh the directory structure when AI generates content',
            outlineUpdateIntervalLabel: 'Update detection interval (seconds)',
            outlineShowUserQueries: 'Show user questions',
            outlineShowUserQueriesTooltip: 'Show user questions',
            outlineOnlyUserQueries: 'Question',
            outlineIntervalUpdated: 'The interval has been set to {val} seconds',
            outlineSyncScrollLabel: 'Synchronized scrolling',
            outlineSyncScrollDesc: 'Automatically highlight the corresponding outline items when the page scrolls',
            // Page display settings
            pageDisplaySettings: 'Page display',
            // Other settings
            otherSettingsTitle: 'Other Settings',
            showCollapsedAnchorLabel: 'anchor',
            showCollapsedAnchorDesc: 'When the panel is collapsed, display the anchor button in the side floating bar',
            showCollapsedThemeLabel: 'theme',
            showCollapsedThemeDesc: 'When the panel is collapsed, display the theme switching button in the side floating bar',
            collapsedButtonsOrderDesc: 'Adjust the display order of collapsed panel buttons',
            preventAutoScrollLabel: 'Prevent automatic scrolling',
            preventAutoScrollDesc: 'When AI generates long content, prevent the page from automatically scrolling to the bottom to facilitate reading the above',
            markdownFixLabel: 'Markdown bold repair',
            markdownFixDesc: 'Fix incorrectly rendered **bold** syntax in Gemini responses',
            //Panel settings
            defaultPanelStateLabel: 'Default display panel',
            defaultPanelStateDesc: 'The panel default remains expanded after reorganizing the page',
            autoHidePanelLabel: 'Automatically hide the panel',
            autoHidePanelDesc: 'Automatically hide when clicking outside the panel (such as the left sidebar, chat area, input box)',
            //Interface layout switch
            disableOutline: 'Disable outline',
            togglePrompts: 'Enable/disable prompt words',
            toggleConversations: 'Enable/Disable Conversations',
            // Session function
            tabConversations: 'Conversations',
            conversationsEmpty: 'No conversation data yet',
            conversationsEmptyHint: 'Click the sync button above to import conversations from the sidebar',
            conversationsSync: 'Sync conversations',
            conversationsSyncing: 'Synchronizing...',
            conversationsSynced: 'Synchronization completed',
            conversationsAddFolder: 'New folder',
            conversationsRename: 'rename',
            conversationsDelete: 'Delete',
            conversationsDeleteConfirm: 'Are you sure you want to delete this folder? Conversations there will be moved to your inbox. ',
            conversationsFolderCreated: 'Folder created',
            conversationsFolderRenamed: 'The folder has been renamed',
            conversationsFolderDeleted: 'Folder deleted',
            conversationsCannotDeleteDefault: 'Cannot delete default folder',
            conversationsIcon: 'icon',
            conversationsFolderName: 'name',
            conversationsFolderNamePlaceholder: 'Enter folder name',
            confirm: 'OK',
            conversationsSyncEmpty: 'Conversation not found',
            conversationsSyncNoChange: 'No new conversations',
            conversationsLocate: 'Locate the current conversation',
            conversationsLocateSuccess: 'The current conversation has been located',
            conversationsLocateNotFound: 'The current conversation is not included and is being synchronized...',
            conversationsLocateNewChat: 'This is a new conversation and has not been saved yet',
            conversationsLocateSyncFailed: 'The conversation was not found after synchronization',
            justNow: 'just',
            minutesAgo: 'minutes ago',
            hoursAgo: 'hours ago',
            daysAgo: 'days ago',
            conversationsSelectFolder: 'Select the synchronization target folder',
            conversationsMoveTo: 'Move to...',
            conversationsMoved: 'Moved to',
            conversationsSyncDeleteTitle: 'Sync delete',
            conversationsSyncDeleteMsg: 'It has been detected that {count} conversations have been deleted in the cloud. Do you want to delete local records simultaneously? ',
            conversationsDeleted: 'Deleted',
            //Session settings
            conversationsSettingsTitle: 'Conversation Settings',
            conversationsSyncUnpinLabel: 'Unpin when updated during synchronization',
            conversationsSyncUnpinDesc: 'During synchronization, unpin conversations that are not pinned on the cloud to the top locally',
            folderRainbowLabel: 'folder rainbow color',
            folderRainbowDesc: 'Assign a different background color to each folder and use a unified solid color after closing',
            conversationsSyncDeleteLabel: 'Synchronically delete the cloud when deleting',
            conversationsSyncDeleteDesc: 'When deleting local conversation records, delete them from {site} cloud at the same time',
            conversationsSyncRenameLabel: 'Sync to cloud when renaming',
            conversationsSyncRenameDesc: 'When modifying the conversation title, update the title in the {site} sidebar',
            conversationsCustomIcon: 'Custom icon',
            batchSelected: '{n} selected',
            batchMove: 'Move',
            batchDelete: 'Delete',
            batchExit: 'Exit',
            batchExport: 'Export',
            exportToMarkdown: 'Markdown',
            exportToJSON: 'JSON',
            exportLoading: 'Loading conversation history...',
            exportSuccess: 'Export successful',
            exportFailed: 'Export failed',
            exportNoContent: 'Conversation content not found',
            copySuccess: 'Copied to clipboard',
            exportNeedOpenFirst: 'Please open the session to be exported first',
            exportUserLabel: 'user',
            exportMetaTitle: 'Export information',
            exportMetaConvTitle: 'Session title',
            exportMetaTime: 'Export time',
            exportMetaSource: 'source',
            exportNotSupported: 'The current site does not support export',
            exportToTXT: 'TXT',
            exportMetaUrl: 'Link',
            exportToClipboard: 'Copy Markdown',
            conversationsRefresh: 'Refresh conversation list',
            conversationsSearchPlaceholder: 'Search conversations...',
            conversationsSearchResult: 'results',
            conversationsNoSearchResult: 'No matching result found',
            conversationsSetTags: 'Set Tags',
            conversationsNewTag: 'New tag',
            conversationsTagName: 'tag name',
            conversationsTagColor: 'Tag color',
            conversationsFilterByTags: 'Filter by tags',
            conversationsClearTags: 'Clear filters',
            conversationsTagCreated: 'Tag has been created',
            conversationsTagUpdated: 'Tag has been updated',
            conversationsTagDeleted: 'Tag has been deleted',
            conversationsTagExists: 'Tag name already exists',
            conversationsUpdateTag: 'Update tag',
            conversationsNoTags: 'No tags yet',
            conversationsManageTags: 'Manage tags',
            conversationsPin: 'Pin 📌',
            conversationsUnpin: 'Unpin',
            conversationsPinned: 'Pinned',
            conversationsUnpinned: 'Unpinned',
            conversationsFilterPinned: 'Filter pinned',
            conversationsClearAll: 'Clear all filters',
            conversationsBatchMode: 'batch operation',
            //History loading
            loadingHistory: 'Loading history...',
            historyLoaded: 'History loading completed',
            stopLoading: 'Stop loading',
            loadingHint: 'Keep the page still, it will automatically stay at the top when completed',
            // edge adsorption
            edgeSnapHideLabel: 'Edge snapping hide',
            edgeSnapHideDesc: 'Automatically hide when dragging the panel to the edge of the screen and display it on hover',
            // Manual anchor point
            setAnchor: 'Set anchor point',
            setAnchorToast: 'Anchor point has been set',
            backToAnchor: 'Return to anchor point',
            noAnchor: 'No anchor yet',
            clearAnchor: 'Clear anchor point',
            clearAnchorToast: 'Anchor point cleared',
            manualAnchorLabel: 'Manual anchor',
            manualAnchorDesc: 'Show manual anchor button on shortcut toolbar',
            // Watermark removal
            watermarkRemovalLabel: 'Remove picture watermark',
            watermarkRemovalDesc: 'Automatically remove NanoBanana watermark from images generated by Gemini AI',
            watermarkProcessing: 'Processing pictures...',
            watermarkProcessed: 'Watermark has been removed',
            watermarkFailed: 'Processing failed',
            //Content settings
            contentExportSettingsTitle: 'Content Settings',
            exportImagesToBase64Label: 'Convert images to Base64 when exporting',
            exportImagesToBase64Desc: 'Convert the images in the conversation to Base64 encoding and embed them in Markdown for offline viewing',
            formulaCopyLabel: 'Double-click to copy formula',
            formulaCopyDesc: 'Double-click the mathematical formula to copy the LaTeX source code (Gemini Standard Edition only)',
            formulaCopied: 'Formula has been copied',
            formulaDelimiterLabel: 'Add delimiter when copying',
            formulaDelimiterDesc: 'Automatically add $ or $$ delimiter according to formula type',
            tableCopyLabel: 'Table copy Markdown',
            tableCopyDesc: 'Add a copy button in the upper right corner of the table to directly copy the Markdown format',
            tableCopied: 'Table has been copied',
        },
        en: {
            panelTitle: 'Gemini Helper',
            tabPrompts: 'Prompts',
            tabSettings: 'Settings',
            searchPlaceholder: 'Search prompts...',
            addPrompt: 'Add New Prompt',
            allCategory: 'All',
            uncategorized: 'Uncategorized',
            manageCategory: '⚙ Manage',
            currentPrompt: 'Current: ',
            scrollTop: 'Top',
            scrollBottom: 'Bottom',
            refresh: 'Refresh',
            collapse: 'Collapse',
            edit: 'Edit',
            delete: 'Delete',
            copy: 'Copy',
            drag: 'Drag',
            save: 'Save',
            cancel: 'Cancel',
            add: 'Add',
            title: 'Title',
            category: 'Category',
            categoryPlaceholder: 'e.g., Coding, Translation',
            content: 'Prompt Content',
            editPrompt: 'Edit Prompt',
            addNewPrompt: 'Add New Prompt',
            fillTitleContent: 'Please fill in title and content',
            promptUpdated: 'Prompt updated',
            promptAdded: 'Prompt added',
            deleted: 'Deleted',
            copied: 'Copied to clipboard',
            cleared: 'Content cleared',
            refreshed: 'Refreshed',
            orderUpdated: 'Order updated',
            inserted: 'Prompt inserted',
            scrolling: 'Page is scrolling, please wait...',
            noTextarea: 'Input not found, please click the input area first',
            confirmDelete: 'Delete this prompt?',
            // Settings panel
            settingsTitle: 'General Settings',
            panelSettingsTitle: 'Panel Settings',
            clearOnSendLabel: 'Auto-fix Chinese input after send',
            clearOnSendDesc: 'Insert zero-width char after send to fix first letter issue (Gemini Business only)',
            settingOn: 'ON',
            settingOff: 'OFF',
            // Model Lock
            modelLockTitle: 'Model Lock',
            modelLockLabel: 'Auto Lock Model',
            modelLockDesc: 'Automatically switch to specified model upon entry',
            modelKeywordLabel: 'Model Keyword',
            modelKeywordPlaceholder: 'e.g., 3 Pro',
            modelKeywordDesc: 'Used to match target model name',
            // Category management
            categoryManage: 'Category Management',
            categoryEmpty: 'No categories yet. Categories are created when you add prompts.',
            rename: 'Rename',
            newCategoryName: 'Enter new category name:',
            categoryRenamed: 'Category renamed',
            confirmDeleteCategory: 'Delete this category? Associated prompts will be moved to "Uncategorized"',
            categoryDeleted: 'Category deleted',
            // Language settings
            languageLabel: 'Language',
            languageDesc: 'Set panel display language, takes effect immediately',
            languageAuto: 'Auto',
            languageZhCN: 'Simplified Chinese',
            languageZhTW: 'Traditional Chinese',
            languageEn: 'English',
            // Page width settings
            pageWidthLabel: 'Page Width',
            pageWidthDesc: 'Adjust chat page width, takes effect immediately',
            enablePageWidth: 'Enable Page Widening',
            widthValue: 'Width Value',
            widthUnit: 'Unit',
            unitPx: 'Pixels (px)',
            unitPercent: 'Percentage (%)',
            // Tab Settings
            tabSettingsTitle: 'Tab Settings',
            openNewTabLabel: 'Open New Chat in New Tab',
            openNewTabDesc: 'Add a button to the panel header to open a new chat in a new tab',
            newTabTooltip: 'New Chat in New Tab',
            autoRenameTabLabel: 'Auto Rename Tab',
            autoRenameTabDesc: 'Change browser tab title to current conversation name',
            renameIntervalLabel: 'Detection Interval',
            renameIntervalDesc: 'Interval for detecting conversation name changes',
            secondsSuffix: 's',
            showStatusLabel: 'Show Status',
            showStatusDesc: 'Display generation status icon in tab title (⏳/✅)',
            showNotificationLabel: 'Desktop Notification',
            showNotificationDesc: 'Send system notification when generation completes',
            notificationSoundLabel: 'Notification Sound',
            notificationSoundDesc: 'Play a sound when generation completes',
            notificationVolumeLabel: 'Sound Volume',
            notifyWhenFocusedLabel: 'Notify When Focused',
            notifyWhenFocusedDesc: 'Send notifications even when the current page is visible',
            autoFocusLabel: 'Auto Focus Window',
            autoFocusDesc: 'Bring window to front when generation completes',
            privacyModeLabel: 'Privacy Mode',
            privacyModeDesc: 'Hide real conversation title, show decoy title (double-click panel header to toggle)',
            privacyTitleLabel: 'Decoy Title',
            privacyTitlePlaceholder: 'e.g., Google, Work Document',
            titleFormatLabel: 'Title Format',
            titleFormatDesc: 'Custom title format, supports placeholders: {status}, {title}, {model}',
            notificationTitle: '✅ {site} Generation Complete',
            notificationBody: 'Click to view results',
            tabOutline: 'Outline',
            outlineEmpty: 'No outline content',
            outlineRefresh: 'Refresh',
            outlineSettings: 'Outline Settings',
            enableOutline: 'Enable Outline',
            outlineMaxLevel: 'Heading Levels',
            outlineLevelAll: 'All (1-6)',
            outlineLevel1: 'Level 1 only',
            outlineLevel2: 'Up to Level 2',
            outlineLevel3: 'Up to Level 3',
            // Refresh button hints
            refreshPrompts: 'Refresh Prompts',
            refreshOutline: 'Refresh Outline',
            refreshSettings: 'Refresh Settings',
            jumpToAnchor: 'Go back to previous position',
            // Outline advanced toolbar
            outlineScrollBottom: 'Scroll to bottom',
            outlineScrollTop: 'Scroll to top',
            outlineExpandAll: 'Expand all',
            outlineCollapseAll: 'Collapse all',
            outlineLocateCurrent: 'Locate current position',
            outlineSearch: 'Search outline...',
            outlineSearchResult: 'result(s)',
            outlineLevelHint: 'headings',
            // Tab Order Settings
            tabOrderSettings: 'Interface Layout',
            tabOrderDesc: 'Adjust the display order of panel tabs',
            moveUp: 'Move Up',
            moveDown: 'Move Down',
            // Reading Navigation Settings
            readingNavigationSettings: 'Reading Navigation',
            anchorSettings: 'Reading History',
            anchorPersistence: 'Enable Reading History',
            anchorPersistenceDesc: 'Automatically remember reading position',
            anchorAutoRestore: 'Auto-Resume',
            anchorAutoRestoreDesc: 'Jump to last position on load',
            anchorCleanup: 'Retention Period',
            anchorCleanupDesc: 'Keep reading progress for days (-1 for infinite)',
            daysSuffix: 'Days',
            cleanupInfinite: 'Infinite',
            restoredPosition: 'Resumed last position',
            cleanupDone: 'Expired data cleaned',
            // Outline Advanced Settings
            outlineAutoUpdateLabel: 'Auto-update outline during conversation',
            outlineAutoUpdateDesc: 'Automatically refresh outline when AI generates content',
            outlineUpdateIntervalLabel: 'Update interval (seconds)',
            outlineShowUserQueries: 'Show user queries',
            outlineShowUserQueriesTooltip: 'Show user queries',
            outlineOnlyUserQueries: 'Queries',
            outlineIntervalUpdated: 'Interval set to {val} seconds',
            outlineSyncScrollLabel: 'Sync scroll',
            outlineSyncScrollDesc: 'Auto-highlight outline item when page scrolls',
            // Page Display Settings
            pageDisplaySettings: 'Page Display',
            // Other Settings
            otherSettingsTitle: 'Other Settings',
            showCollapsedAnchorLabel: 'Anchor',
            showCollapsedAnchorDesc: 'Display anchor button in sidebar when panel is collapsed',
            showCollapsedThemeLabel: 'Theme',
            showCollapsedThemeDesc: 'Display theme toggle button in sidebar when panel is collapsed',
            collapsedButtonsOrderDesc: 'Adjust the display order of collapsed panel buttons',
            preventAutoScrollLabel: 'Prevent auto-scroll',
            preventAutoScrollDesc: 'Stop page from auto-scrolling to bottom during AI generation',
            markdownFixLabel: 'Markdown Bold Fix',
            markdownFixDesc: 'Fix unrendered **bold** syntax in Gemini responses',
            // Panel Settings
            defaultPanelStateLabel: 'Show Panel by Default',
            defaultPanelStateDesc: 'Keep panel expanded after page refresh',
            autoHidePanelLabel: 'Auto-hide Panel',
            autoHidePanelDesc: 'Hide panel when clicking outside (sidebar, chat area, input box)',
            // Interface Toggle
            disableOutline: 'Disable Outline',
            togglePrompts: 'Toggle Prompts',
            toggleConversations: 'Toggle Conversations',
            // Conversations
            tabConversations: 'Conversations',
            conversationsEmpty: 'No conversations yet',
            conversationsEmptyHint: 'Click sync button above to import from sidebar',
            conversationsSync: 'Sync',
            conversationsSyncing: 'Syncing...',
            conversationsSynced: 'Synced',
            conversationsAddFolder: 'New Folder',
            conversationsRename: 'Rename',
            conversationsDelete: 'Delete',
            conversationsDeleteConfirm: 'Delete this folder? Conversations will be moved to Inbox.',
            conversationsFolderCreated: 'Folder created',
            conversationsFolderRenamed: 'Folder renamed',
            conversationsFolderDeleted: 'Folder deleted',
            conversationsCannotDeleteDefault: 'Cannot delete default folder',
            conversationsIcon: 'Icon',
            conversationsFolderName: 'Name',
            conversationsFolderNamePlaceholder: 'Enter folder name',
            confirm: 'Confirm',
            conversationsSyncEmpty: 'No conversations found',
            conversationsSyncNoChange: 'No new conversations',
            conversationsLocate: 'Locate current chat',
            conversationsLocateSuccess: 'Located current conversation',
            conversationsLocateNotFound: 'Chat not indexed, syncing...',
            conversationsLocateNewChat: 'This is a new chat, not saved yet',
            conversationsLocateSyncFailed: 'Chat still not found after sync',
            justNow: 'Just now',
            minutesAgo: 'm ago',
            hoursAgo: 'h ago',
            daysAgo: 'd ago',
            conversationsSelectFolder: 'Select sync folder',
            conversationsMoveTo: 'Move to...',
            conversationsMoved: 'Moved to',
            conversationsSyncDeleteTitle: 'Sync Deletion',
            conversationsSyncDeleteMsg: '{count} conversation(s) have been deleted from cloud. Remove local records?',
            conversationsDeleted: 'Removed',
            // Conversation settings
            conversationsSettingsTitle: 'Conversation Settings',
            conversationsSyncUnpinLabel: 'Sync unpin on sync',
            conversationsSyncUnpinDesc: 'Update local pin status when conversation is unpinned in cloud',
            folderRainbowLabel: 'Folder Rainbow Colors',
            folderRainbowDesc: 'Assign different background colors to folders, disable for uniform color',
            conversationsSyncDeleteLabel: 'Sync delete to cloud',
            conversationsSyncDeleteDesc: 'When deleting local record, also delete from {site} cloud',
            conversationsSyncRenameLabel: 'Sync rename to cloud',
            conversationsSyncRenameDesc: 'When renaming conversation, also update title in {site} sidebar',
            conversationsCustomIcon: 'Custom Icon',
            batchSelected: 'Selected {n}',
            batchMove: 'Move',
            batchDelete: 'Delete',
            batchExit: 'Exit',
            batchExport: 'Export',
            exportToMarkdown: 'Markdown',
            exportToJSON: 'JSON',
            exportLoading: 'Loading conversation history...',
            exportSuccess: 'Export successful',
            exportFailed: 'Export failed',
            exportNoContent: 'No conversation content found',
            copySuccess: 'Copied to clipboard',
            exportNeedOpenFirst: 'Please open the conversation first',
            exportUserLabel: 'User',
            exportMetaTitle: 'Export Info',
            exportMetaConvTitle: 'Conversation Title',
            exportMetaTime: 'Export Time',
            exportMetaSource: 'Source',
            exportNotSupported: 'Export not supported for this site',
            exportToTXT: 'TXT',
            exportMetaUrl: 'URL',
            exportToClipboard: 'Copy Markdown',
            conversationsRefresh: 'Refresh List',
            conversationsSearchPlaceholder: 'Search conversations...',
            conversationsSearchResult: 'result(s)',
            conversationsNoSearchResult: 'No matching results',
            conversationsSetTags: 'Set Tags',
            conversationsNewTag: 'New Tag',
            conversationsTagName: 'Tag Name',
            conversationsTagColor: 'Tag Color',
            conversationsFilterByTags: 'Filter by Tags',
            conversationsClearTags: 'Clear Filter',
            conversationsTagCreated: 'Tag Created',
            conversationsTagUpdated: 'Tag Updated',
            conversationsTagDeleted: 'Tag Deleted',
            conversationsTagExists: 'Tag name already exists',
            conversationsUpdateTag: 'Update Tag',
            conversationsNoTags: 'No Tags',
            conversationsPin: 'Pin📌',
            conversationsUnpin: 'Unpin',
            conversationsPinned: 'Pinned',
            conversationsUnpinned: 'Unpinned',
            conversationsFilterPinned: 'Filter Pinned',
            conversationsClearAll: 'Clear all filters',
            conversationsBatchMode: 'Batch Mode',
            // History loading
            loadingHistory: 'Loading history...',
            historyLoaded: 'History loaded',
            stopLoading: 'Stop loading',
            loadingHint: 'Keep page still, will scroll to top when done',
            // Edge Snap
            edgeSnapHideLabel: 'Edge Snap Hide',
            edgeSnapHideDesc: 'Auto-hide panel when dragged to screen edge, hover to show',
            // Manual Anchor
            setAnchor: 'Set Anchor',
            setAnchorToast: 'Anchor set',
            backToAnchor: 'Back to Anchor',
            noAnchor: 'No anchor',
            clearAnchor: 'Clear Anchor',
            clearAnchorToast: 'Anchor cleared',
            manualAnchorLabel: 'Manual Anchor',
            manualAnchorDesc: 'Show manual anchor buttons in quick toolbar',
            // Watermark Removal
            watermarkRemovalLabel: 'Remove Image Watermark',
            watermarkRemovalDesc: 'Automatically remove NanoBanana watermark from Gemini AI generated images',
            watermarkProcessing: 'Processing image...',
            watermarkProcessed: 'Watermark removed',
            watermarkFailed: 'Processing failed',
            // Content Settings
            contentExportSettingsTitle: 'Content',
            exportImagesToBase64Label: 'Export Images as Base64',
            exportImagesToBase64Desc: 'Convert images to Base64 in exported Markdown for offline viewing',
            formulaCopyLabel: 'Double-Click Copy Formula',
            formulaCopyDesc: 'Copy LaTeX source on double-click (Gemini Standard only)',
            formulaCopied: 'Formula copied',
            formulaDelimiterLabel: 'Add Delimiters on Copy',
            formulaDelimiterDesc: 'Automatically add $ or $$ delimiters based on formula type',
            tableCopyLabel: 'Table Copy Markdown',
            tableCopyDesc: 'Add copy button to tables for direct Markdown copy',
            tableCopied: 'Table copied',
            scrollContainerNotFound: 'Scroll container not found',
            noPrompts: 'No prompts',
            inboxName: 'Inbox',
            imageProcessingFailed: 'Image processing failed, exporting with original link',
            copyFailed: 'Copy failed',
            autoThemeFailed: 'Auto theme switch failed, please switch manually in settings',
            noReadingAnchor: 'No reading anchor (click Top/Bottom button to generate)',
            promptScrolling: 'Page scrolling, please select prompt later',
            batchMoveSuccess: 'Moved {count} conversations to {folder}',
            batchDeleteSuccess: 'Deleted {count} conversations',
            categoryRenamedSuccess: 'Category renamed to "{newName}"',
            categoryDeletedSuccess: 'Category "{name}" deleted',
        },
    };

    // ============= Default prompt dictionary =============
    const DEFAULT_PROMPTS = [
        {
            id: 'default_1',
            title: 'Code Optimization',
            content: 'Please optimize the following code to improve performance and readability:\n\n',
            category: 'Coding',
        },
        {
            id: 'default_2',
            title: 'Translation Assistant',
            content: 'Please translate the following content into English, maintaining the accuracy of professional terminology:\n\n',
            category: 'Translation',
        },
    ];

    // ============= Page width default configuration =============
    const DEFAULT_WIDTH_SETTINGS = {
        gemini: { enabled: false, value: '70', unit: '%' },
        'gemini-business': { enabled: false, value: '1600', unit: 'px' },
    };

    // ============= Default configuration of outline function =============
    const DEFAULT_OUTLINE_SETTINGS = {
        enabled: true,
        maxLevel: 6, // How many levels of titles are displayed (1-6)
        autoUpdate: true,
        updateInterval: 3,
        showUserQueries: false, // Display user questions, grouped by conversation round
        syncScroll: true, // Automatically highlight outline items when the page scrolls
    };

    // ================ i18n method ==================
    // Language detection function (supports manual setting)
    function detectLanguage() {
        const settingLang = GM_getValue(SETTING_KEYS.LANGUAGE, 'en');
        if (settingLang !== 'auto') {
            return settingLang;
        }
        const navLang = navigator.language || navigator.userLanguage || 'en';
        if (navLang.startsWith('zh-TW') || navLang.startsWith('zh-HK')) {
            return 'zh-TW';
        }
        if (navLang.startsWith('zh')) {
            return 'zh-CN';
        }
        return 'en';
    }

    //Global i18n translation function
    //Cache language detection results to avoid re-detection for each call
    let _cachedLang = null;

    function t(key, params = {}) {
        if (!_cachedLang) {
            _cachedLang = detectLanguage();
        }
        let text = I18N[_cachedLang]?.[key] || I18N['en']?.[key] || key;

        //Replace parameters
        if (params) {
            Object.keys(params).forEach((k) => {
                text = text.replace(new RegExp(`{${k}}`, 'g'), params[k]);
            });
        }
        return text;
    }

    // This function needs to be called to clear the cache when the language is changed.
    function resetLanguageCache() {
        _cachedLang = null;
    }

    // ==================== Site Adapter Pattern ====================

    /**
     * site adapter base class * When adding a new site, inherit this class and implement all abstract methods*/
    class SiteAdapter {
        constructor() {
            this.textarea = null;
        }

        /**
         * Check whether the current page matches this site * @returns {boolean}         */
        match() {
            throw new Error('match() must be implemented');
        }

        /**
         * Returns the site identifier (for configuration storage) * @returns {string}         */
        getSiteId() {
            throw new Error('getSiteId() must be implemented');
        }

        /**
         * Return site display name * @returns {string}         */
        getName() {
            throw new Error('getName() must be implemented');
        }

        /**
         * Get the current session ID (for anchor persistence) * @returns {string} Session ID         */
        getSessionId() {
            // Optimization implementation: first remove the query parameters (? and subsequent content) in the URL, and then obtain the last paragraph
            const urlWithoutQuery = window.location.href.split('?')[0];
            const parts = urlWithoutQuery.split('/').filter((p) => p);
            return parts.length > 0 ? parts[parts.length - 1] : 'default';
        }

        /**
         * Whether to support opening a new conversation in a new tab * @returns {boolean}         */
        supportsNewTab() {
            return true;
        }

        /**
         * Get the URL opened by the new tab * @returns {string}         */
        getNewTabUrl() {
            return window.location.origin;
        }

        /**
         * Whether to support tab renaming * @returns {boolean}         */
        supportsTabRename() {
            return true;
        }

        /**
         * Get the current session/conversation name (for tab renaming) * @returns {string|null}         */
        getSessionName() {
            // Default implementation: attempts to extract from document.title
            const title = document.title;
            if (title) {
                // Remove the site name suffix, such as "Conversation Title - Gemini"
                const parts = title.split(' - ');
                if (parts.length > 1) {
                    return parts.slice(0, -1).join(' - ').trim();
                }
                return title.trim();
            }
            return null;
        }

        /**
         * Determine whether you are currently on a new conversation page (no conversation has been initiated) * New conversation pages should not update tabs with old conversation titles and should not record reading history * @returns {boolean}         */
        isNewConversation() {
            return false;
        }

        /**
         * Get the sidebar session list * Subclasses should override this method to extract session data from the site DOM * @returns {Array<{id: string, title: string, url: string, isActive: boolean}>}         */
        getConversationList() {
            return [];
        }

        /**
         * Get the scrollable container of the sidebar * Subclasses should override this method to return the scrollable container element of the sidebar * @returns {Element|null}         */
        getSidebarScrollContainer() {
            return null;
        }

        /**
         * Get session observer configuration (for sidebar real-time monitoring) * Subclasses should override this method to provide site-specific configuration * @returns {{         *   selector: string, // Session element CSS selector * shadow: boolean, // Whether Shadow DOM penetration is required * extractInfo: function(Element): Object|null, // Extract session information from the element * getTitleElement: function(Element): Element // Get the title element (used to monitor changes) * }|null} Return null to indicate not supported*/
        getConversationObserverConfig() {
            return null;
        }

        /**
         * Scroll to load all sessions * Simulate scrolling the sidebar to the bottom until all sessions have loaded * @returns {Promise<void>}         */
        async loadAllConversations() {
            const container = this.getSidebarScrollContainer();
            if (!container) return;

            let lastCount = 0;
            let stableRounds = 0;
            const maxStableRounds = 3; // Stop if there is no new addition for 3 consecutive times

            while (stableRounds < maxStableRounds) {
                container.scrollTop = container.scrollHeight;
                await new Promise((r) => setTimeout(r, 500));

                // Use DOMToolkit to penetrate Shadow DOM to query the number of sessions
                const conversations = DOMToolkit.query('.conversation', { all: true, shadow: true }) || [];
                const currentCount = conversations.length;
                if (currentCount === lastCount) {
                    stableRounds++;
                } else {
                    lastCount = currentCount;
                    stableRounds = 0;
                }
            }
        }

        /**
         * Detect whether the AI is generating a response * @returns {boolean}         */
        isGenerating() {
            // Default implementation: subclasses should override this method
            return false;
        }

        /**
         * Get the currently used model name * @returns {string|null}         */
        getModelName() {
            // Default implementation: subclasses should override this method
            return null;
        }

        /**
         * Get network monitoring configuration (for background task completion detection) * Subclasses can override this method to provide site-specific configuration * @returns {{         *   urlPatterns: string[], // URL patterns to monitor (including matches) * silenceThreshold: number // Silence determination time (milliseconds) * }|null} Return null to disable network monitoring.*/
        getNetworkMonitorConfig() {
            return null;
        }

        /**
         * Returns the site theme color * @returns {{primary: string, secondary: string}}         */
        getThemeColors() {
            throw new Error('getThemeColors() must be implemented');
        }

        /**
         * Returns a list of CSS selectors that need to be widened * @returns {Array<{selector: string, property: string}>}         */
        getWidthSelectors() {
            return [];
        }

        /**
         * Return the input box selector list * @returns {string[]}         */
        getTextareaSelectors() {
            return [];
        }

        /**
         * Get the submit button selector, which can match selectors such as ID, class name, attributes, etc.         *
         * @returns submit button selector         */
        getSubmitButtonSelectors() {
            return [];
        }

        /**
         * Find the input box element * Default implementation: traverse the selector to find * @returns {HTMLElement|null}         */
        findTextarea() {
            for (const selector of this.getTextareaSelectors()) {
                const elements = document.querySelectorAll(selector);
                for (const element of elements) {
                    if (this.isValidTextarea(element)) {
                        this.textarea = element;
                        return element;
                    }
                }
            }
            return null;
        }

        /**
         * Verify whether the input box is valid * @param {HTMLElement} element         * @returns {boolean}
         */
        isValidTextarea(element) {
            return element.offsetParent !== null;
        }

        /**
         * Insert content into the input box * @param {string} content         * @returns {Promise<boolean>|boolean}
         */
        insertPrompt(content) {
            throw new Error('insertPrompt() must be implemented');
        }

        /**
         * Clear the input box content*/
        clearTextarea() {
            if (this.textarea) {
                this.textarea.value = '';
                this.textarea.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }

        shouldPreventAutoScroll() {
            return !!(window.geminiHelper && window.geminiHelper.scrollLockManager && window.geminiHelper.scrollLockManager.enabled);
        }

        focusElement(element) {
            if (!element) return;
            if (this.shouldPreventAutoScroll()) {
                try {
                    element.focus({ preventScroll: true });
                    return;
                } catch (e) {
                    // Fallback to default focus behavior.
                }
            }
            element.focus();
        }

        /**
         * Get the scroll container * @returns {HTMLElement}         */
        getScrollContainer() {
            // Exactly matches the scrolling container, returns null if not found (does not fallback to body)
            // This is important for synchronous scrolling: must be bound to the correct container
            const selectors = [
                'infinite-scroller.chat-history', // Gemini main dialog scrolling container
                '.chat-mode-scroller',
                'main',
                '[role="main"]',
                '.conversation-container',
                '.chat-container',
                'div.content-container', // Gemini share page scrolling container
            ];
            for (const selector of selectors) {
                const container = document.querySelector(selector);
                if (container && container.scrollHeight > container.clientHeight) {
                    // If a normal container is found, clear the Flutter container cache
                    this._cachedFlutterScrollContainer = null;
                    return container;
                }
            }

            // Check if cached Flutter container is still valid
            if (this._cachedFlutterScrollContainer && this._cachedFlutterScrollContainer.isConnected) {
                return this._cachedFlutterScrollContainer;
            }

            // Try to find in iframe (Gemini graphic mode)
            // iframe has allow-same-origin and can access its internal DOM across domains
            const iframes = document.querySelectorAll('iframe[sandbox*="allow-same-origin"]');
            for (const iframe of iframes) {
                try {
                    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
                    if (iframeDoc) {
                        // Find scroll container inside flutter-view
                        const scrollContainer = iframeDoc.querySelector('flt-semantics[style*="overflow-y: scroll"]:not([style*="overflow-x: scroll"])');
                        if (scrollContainer && scrollContainer.scrollHeight > scrollContainer.clientHeight) {
                            // Cache found Flutter containers
                            this._cachedFlutterScrollContainer = scrollContainer;
                            return scrollContainer;
                        }
                    }
                } catch (e) {
                    // Cross-domain iframes will throw an error, ignore
                    console.warn('[GeminiHelper] Failed to access iframe:', e.message);
                }
            }

            // The container may not be loaded yet (SPA dynamic rendering), return null to let the caller decide to try again
            return null;
        }

        /**
         * Get the anchor element information visible in the current viewport (for precise positioning) * @returns {Object|null} { selector, offset, index }         */
        getVisibleAnchorElement() {
            const container = this.getScrollContainer();
            if (!container) return null;

            const scrollTop = container.scrollTop;
            const selectors = this.getChatContentSelectors();
            if (!selectors.length) return null;

            // Find all candidate elements
            const candidates = Array.from(container.querySelectorAll(selectors.join(', ')));
            if (!candidates.length) return null;

            let bestElement = null;

            for (let i = 0; i < candidates.length; i++) {
                const el = candidates[i];
                const top = el.offsetTop;

                // Strategy: Find the last "top" element above (or just above) the viewport = the starting element the user is currently reading
                if (top <= scrollTop + 100) {
                    bestElement = el;
                } else {
                    // Subsequent elements are all below the viewport, stop
                    break;
                }
            }

            if (!bestElement && candidates.length > 0) bestElement = candidates[0];

            if (bestElement) {
                const offset = scrollTop - bestElement.offsetTop;
                let selector = '';
                let id = bestElement.getAttribute('data-message-id') || bestElement.id;

                if (id) {
                    selector = `[data-message-id="${id}"]`;
                    if (!bestElement.matches(selector)) selector = `#${id}`;
                    return { type: 'selector', selector: selector, offset: offset };
                } else {
                    const globalIndex = candidates.indexOf(bestElement);
                    if (globalIndex !== -1) {
                        // Enhancement: Record text fingerprints to prevent index offset caused by historical loading
                        const textSignature = (bestElement.textContent || '').trim().substring(0, 50);
                        return { type: 'index', index: globalIndex, offset: offset, textSignature: textSignature };
                    }
                }
            }
            return null;
        }

        /**
         * Resume scrolling based on saved anchor information * @param {Object} anchorData * @returns {boolean} Whether the recovery is successful*/
        restoreScroll(anchorData) {
            const container = this.getScrollContainer();
            if (!container || !anchorData) return false;

            let targetElement = null;

            if (anchorData.type === 'selector' && anchorData.selector) {
                targetElement = container.querySelector(anchorData.selector);
            } else if (anchorData.type === 'index' && typeof anchorData.index === 'number') {
                const selectors = this.getChatContentSelectors();
                const candidates = Array.from(container.querySelectorAll(selectors.join(', ')));

                // Try using indexes first
                if (candidates[anchorData.index]) {
                    targetElement = candidates[anchorData.index];

                    // If there is a text fingerprint, verify it
                    if (anchorData.textSignature) {
                        const currentText = (targetElement.textContent || '').trim().substring(0, 50);
                        // If the text does not match, the index may be offset (e.g. historical messages are loaded)
                        // Try a full list search at this time
                        if (currentText !== anchorData.textSignature) {
                            // console.log('Anchor index mismatch, searching by text signature...');
                            const found = candidates.find((c) => (c.textContent || '').trim().substring(0, 50) === anchorData.textSignature);
                            if (found) targetElement = found;
                        }
                    }
                } else {
                    // Index out of bounds (maybe the message was deleted?), try text search
                    if (anchorData.textSignature) {
                        const found = candidates.find((c) => (c.textContent || '').trim().substring(0, 50) === anchorData.textSignature);
                        if (found) targetElement = found;
                    }
                }
            }

            if (targetElement) {
                const targetTop = targetElement.offsetTop + (anchorData.offset || 0);
                container.scrollTo({ top: targetTop, behavior: 'instant', __bypassLock: true });
                return true;
            }
            return false;
        }

        /**
         * Executed after the page is loaded * @param {Object} options - configuration items { clearOnInit: boolean, lockModel: boolean }*/
        afterPropertiesSet(options = {}) {
            const { modelLockConfig } = options;
            // Default initialization logic: If model locking is configured and enabled, try to lock the model
            if (modelLockConfig && modelLockConfig.enabled) {
                console.log(`[${this.getName()}] Triggering auto model lock:`, modelLockConfig.keyword);
                this.lockModel(modelLockConfig.keyword);
            }
        }

        /**
         * Determine whether styles should be injected into the specified Shadow Host * Used to solve the problem of Shadow DOM style pollution*/
        shouldInjectIntoShadow(host) {
            return true;
        }

        /**
         * Get the selector of the conversation history container * @returns {string} CSS selector*/
        getResponseContainerSelector() {
            return '';
        }

        /**
         * Get the selector list of chat content elements * Used for MutationObserver to detect new messages and cooperate with the scroll lock function * @returns {string[]} CSS selector list*/
        getChatContentSelectors() {
            return [];
        }

        /**
         * Get the selector of the user question element (used for outline grouping function) * @returns {string|null} CSS selector, returning null means not supported*/
        getUserQuerySelector() {
            return null;
        }

        /**
         * Extract text from the user question element (for outline grouping function) * @param {Element} element DOM element of the user question * @returns {string} Text content of the user question*/
        extractUserQueryText(element) {
            return element.textContent?.trim() || '';
        }

        /**
         * Extract the outline (title list) from the page * @param {number} maxLevel Maximum title level (1-6) * @param {boolean} includeUserQueries Whether to include user questions (as a level 0 node) * @returns {Array<{level: number, text: string, element: Element|null, isUserQuery?: boolean}>}         */
        extractOutline(maxLevel = 6, includeUserQueries = false) {
            return [];
        }

        /**
         * Whether to support scroll lock function * @returns {boolean}         */
        supportsScrollLock() {
            return false; // Not supported by default unless explicitly declared by a subclass
        }

        /**
         * Get export configuration (for session export functionality) * Subclasses should override this method to provide site-specific configuration * @returns {{         *   userQuerySelector: string, // User question element selector * assistantResponseSelector: string, // AI reply element selector * turnSelector: string|null, // Conversation turn container selector (optional) * useShadowDOM: boolean // Whether to penetrate Shadow DOM * }|null} Return null to indicate that export is not supported*/
        getExportConfig() {
            return null;
        }

        // ============= New conversation monitoring =============

        /**
         * Get the selector list for the "New Conversation" button * @returns {string[]}         */
        getNewChatButtonSelectors() {
            return [];
        }

        /**
         * Bind new dialogue trigger event (click button or shortcut key) * @param {Function} callback - callback function when triggered*/
        bindNewChatListeners(callback) {
            // 1. Shortcut key monitoring (Ctrl + Shift + O)
            document.addEventListener('keydown', (e) => {
                if (e.ctrlKey && e.shiftKey && (e.key === 'o' || e.key === 'O')) {
                    console.log(`[${this.getName()}] New chat shortcut detected.`);
                    // Give a little delay to wait for the page to respond
                    setTimeout(callback, 500);
                }
            });

            // 2. Button click monitoring
            document.addEventListener(
                'click',
                (e) => {
                    const selectors = this.getNewChatButtonSelectors();
                    if (selectors.length === 0) return;

                    // Use composedPath() to support element matching in Shadow DOM
                    const path = e.composedPath();
                    for (const target of path) {
                        if (target === document || target === window) break;

                        for (const selector of selectors) {
                            if (target.matches && target.matches(selector)) {
                                console.log(`[${this.getName()}] New chat button clicked.`);
                                setTimeout(callback, 500);
                                return;
                            }
                        }
                    }
                },
                true,
            ); // Use capture phase to ensure capture
        }

        // ============= Model locking function (abstract interface) =============

        /**
         * Get the default model locking settings (overridable per site) * @returns {{ enabled: boolean, keyword: string }}         */
        getDefaultLockSettings() {
            return { enabled: false, keyword: '' };
        }

        /**
         * Get model lock configuration * Subclasses need to override this method to provide specific configuration * @param {string} keyword - target model keyword (passed in by settings) * @returns {{         *   targetModelKeyword: string, // Target model name keyword (for matching) * selectorButtonSelectors: string[], // CSS selector list for model selector buttons * menuItemSelector: string, // CSS selector for menu items * checkInterval: number, // Check interval (milliseconds) * maxAttempts: number, // Maximum number of attempts * menuRenderDelay: number //Menu rendering waiting time (milliseconds) * }|null}         */
        getModelSwitcherConfig(keyword) {
            return null;
        }

        /**
         /**
         * Generic model locking implementation * Execute locking logic based on the configuration returned by getModelSwitcherConfig() * @param {string} keyword - target model keyword * @param {Function} onSuccess callback after success (optional)*/
        lockModel(keyword, onSuccess = null) {
            const config = this.getModelSwitcherConfig(keyword);
            if (!config) return;

            const { targetModelKeyword, selectorButtonSelectors, menuItemSelector, checkInterval = 1500, maxAttempts = 20, menuRenderDelay = 500 } = config;

            let attempts = 0;
            let isSelecting = false;
            // Helper function: normalize text (lowercase + remove spaces)
            const normalize = (str) => (str || '').toLowerCase().trim();
            const target = normalize(targetModelKeyword);

            const timer = setInterval(() => {
                attempts++;
                if (attempts > maxAttempts) {
                    console.warn(`Gemini Helper: Model lock timed out for "${targetModelKeyword}"`);
                    clearInterval(timer);
                    return;
                }

                if (isSelecting) return;

                // 1. Find the model selector button
                const selectorBtn = this.findElementBySelectors(selectorButtonSelectors);
                if (!selectorBtn) return;

                // 2. Check whether the current model is already the target model (not case sensitive)
                const currentText = selectorBtn.textContent || selectorBtn.innerText || '';
                if (normalize(currentText).includes(target)) {
                    console.log(`Gemini Helper: Model is already locked to "${targetModelKeyword}"`);
                    clearInterval(timer);
                    if (onSuccess) onSuccess();
                    return;
                }

                // 3. Mark is being selected
                isSelecting = true;

                // 4. Click to expand the menu
                selectorBtn.click();

                // 5. Wait for the menu to render and then find and click the target item
                setTimeout(() => {
                    const menuItems = this.findAllElementsBySelector(menuItemSelector);

                    // If the menu item is found, the menu has been rendered
                    if (menuItems.length > 0) {
                        let found = false;

                        for (const item of menuItems) {
                            const itemText = item.textContent || item.innerText || '';
                            // Case-insensitive matching
                            if (normalize(itemText).includes(target)) {
                                item.click();
                                found = true;
                                clearInterval(timer);
                                console.log(`Gemini Helper: Switched to model "${targetModelKeyword}"`);
                                // Delay closing menu panel
                                setTimeout(() => {
                                    document.body.click();
                                    if (onSuccess) onSuccess();
                                }, 100);
                                break;
                            }
                        }

                        if (!found) {
                            // The menu is open but the target model is not found, stop retrying to avoid infinite loop flickering
                            console.warn(`Gemini Helper: Target model "${targetModelKeyword}" not found in menu. Aborting.`);
                            clearInterval(timer); // Key: Stop the timer
                            document.body.click(); // Close menu
                            isSelecting = false;
                        }
                    } else {
                        // Menu may not be rendering or selectors may not match, allow retries (until timeout)
                        isSelecting = false;
                        document.body.click(); // Try closing to reset status
                    }
                }, menuRenderDelay);
            }, checkInterval);
        }

        /**
         * Find a single element through a list of selectors (Shadow DOM supported) * @param {string[]} selectors         * @returns {Element|null}
         */
        findElementBySelectors(selectors) {
            // Using DOMToolkit for Shadow DOM penetration search
            return DOMToolkit.query(selectors, { shadow: true });
        }

        /**
         * Find all elements by selector (Shadow DOM supported) * @param {string} selector         * @returns {Element[]}
         */
        findAllElementsBySelector(selector) {
            // Shadow DOM penetration lookup using DOMToolkit (returns all matches)
            return DOMToolkit.query(selector, { all: true, shadow: true });
        }
    }

    /**
     * Gemini adapter (gemini.google.com)     */
    class GeminiAdapter extends SiteAdapter {
        match() {
            return window.location.hostname.includes('gemini.google') && !window.location.hostname.includes('business.gemini.google');
        }

        getSiteId() {
            return 'gemini';
        }

        getName() {
            return 'Gemini';
        }

        getThemeColors() {
            return { primary: '#4285f4', secondary: '#34a853' };
        }

        getNewTabUrl() {
            return 'https://gemini.google.com/app';
        }

        isNewConversation() {
            const path = window.location.pathname;
            return path === '/app' || path === '/app/';
        }

        /**
         * Check whether it is a shared page (read-only) * @returns {boolean}         */
        isSharePage() {
            return window.location.pathname.startsWith('/share/');
        }

        /**
         * Extract conversation list from sidebar * @returns {Array<{id: string, title: string, url: string, isActive: boolean}>}         */
        getConversationList() {
            const items = DOMToolkit.query('.conversation', { all: true }) || [];
            return Array.from(items)
                .map((el) => {
                    // Extract session ID from jslog attribute (Use safer regex that allows dashes/underscores)
                    const jslog = el.getAttribute('jslog') || '';
                    const idMatch = jslog.match(/\["c_([^"]+)"/);
                    const id = idMatch ? idMatch[1] : '';
                    const title = el.querySelector('.conversation-title')?.textContent?.trim() || '';

                    // Detect if it is a cloud pinned session (detect the actual push_pin icon, not the container)
                    const isPinned = !!el.querySelector('mat-icon[fonticon="push_pin"]');

                    return {
                        id: id,
                        title: title,
                        url: id ? `https://gemini.google.com/app/${id}` : '',
                        isActive: el.classList.contains('selected'),
                        isPinned: isPinned,
                    };
                })
                .filter((c) => c.id); // Filter out items without ID
        }

        /**
         * Get the sidebar scrollable container * @returns {Element|null}         */
        getSidebarScrollContainer() {
            return DOMToolkit.query('infinite-scroller[scrollable="true"]') || DOMToolkit.query('infinite-scroller');
        }

        /**
         * Get session observer configuration (for sidebar real-time monitoring)*/
        getConversationObserverConfig() {
            return {
                selector: '.conversation',
                shadow: false,
                extractInfo: (el) => {
                    const jslog = el.getAttribute('jslog') || '';
                    const idMatch = jslog.match(/\["c_([^"]+)"/);
                    const id = idMatch ? idMatch[1] : '';
                    if (!id) return null;
                    // Use precise selectors to extract titles and avoid hidden text such as "Fixed dialogue"
                    const title = el.querySelector('.conversation-title')?.textContent?.trim() || '';
                    // Detect whether it is a pinned session in the cloud
                    const isPinned = !!el.querySelector('mat-icon[fonticon="push_pin"]');
                    return {
                        id,
                        title,
                        url: `https://gemini.google.com/app/${id}`,
                        isPinned,
                    };
                },
                getTitleElement: (el) => el.querySelector('.conversation-title') || el,
            };
        }

        getSessionName() {
            // Get from sidebar activity conversation title
            const titleEl = document.querySelector('.conversation-title');
            if (titleEl) {
                const name = titleEl.textContent?.trim();
                if (name) return name;
            }
            // Fallback to base class default implementation (extracted from document.title)
            return super.getSessionName();
        }

        getNewChatButtonSelectors() {
            return [
                '.new-chat-button',
                '.chat-history-new-chat-button',
                '[aria-label="New chat"]',
                '[aria-label="\u65b0\u5bf9\u8bdd"]',
                '[aria-label="\u53d1\u8d77\u65b0\u5bf9\u8bdd"]',
                '[data-testid="new-chat-button"]',
                '[data-test-id="new-chat-button"]',
                '[data-test-id="expanded-button"]',
                // Temporary chat button
                '[data-test-id="temp-chat-button"]',
                'button[aria-label="\u4e34\u65f6\u5bf9\u8bdd"]',
            ];
        }

        getWidthSelectors() {
            return [
                { selector: '.conversation-container', property: 'max-width' },
                { selector: '.input-area-container', property: 'max-width' },
                // User message right aligned
                {
                    selector: 'user-query',
                    property: 'max-width',
                    value: '100%',
                    noCenter: true,
                    extraCss: 'display: flex !important; justify-content: flex-end !important;',
                },
                {
                    selector: '.user-query-container',
                    property: 'max-width',
                    value: '100%',
                    noCenter: true,
                    extraCss: 'justify-content: flex-end !important;',
                },
            ];
        }

        getTextareaSelectors() {
            return ['div[contenteditable="true"].ql-editor', 'div[contenteditable="true"]', '[role="textbox"]', '[aria-label*="Enter a prompt"]'];
        }

        getSubmitButtonSelectors() {
            return ['button[aria-label*="Send"]', 'button[aria-label*="\u53d1\u9001"]', '.send-button', '[data-testid*="send"]'];
        }

        isValidTextarea(element) {
            // Must be a visible contenteditable element
            if (element.offsetParent === null) return false;
            const isContentEditable = element.getAttribute('contenteditable') === 'true';
            const isTextbox = element.getAttribute('role') === 'textbox';
            // Exclude the UI of the script itself
            if (element.closest('#gemini-helper-panel')) return false;

            return isContentEditable || isTextbox || element.classList.contains('ql-editor');
        }

        insertPrompt(content) {
            const editor = this.textarea;
            if (!editor) return false;

            // Verify that the element is still in the DOM
            if (!editor.isConnected) {
                this.textarea = null;
                return false;
            }

            this.focusElement(editor);
            // Verify whether focus is successful (prevent selectAll from selecting the entire document when textarea is invalid)
            if (document.activeElement !== editor && !editor.contains(document.activeElement)) {
                console.warn('[GeminiHelper] insertPrompt: focus failed, skipping execCommand');
                return false;
            }

            try {
                // Select all first
                document.execCommand('selectAll', false, null);
                // then insert new content
                const success = document.execCommand('insertText', false, content);
                if (!success) {
                    throw new Error('execCommand returned false');
                }
            } catch (e) {
                // Downgrade plan: directly replace content without overlay
                editor.textContent = content;
                editor.dispatchEvent(new Event('input', { bubbles: true }));
                editor.dispatchEvent(new Event('change', { bubbles: true }));
            }
            return true;
        }

        clearTextarea() {
            if (!this.textarea) return;

            // Verify that the element is still in the DOM
            if (!this.textarea.isConnected) {
                this.textarea = null;
                return;
            }

            this.focusElement(this.textarea);
            // Verify whether focus is successful (prevent selectAll from selecting the entire document when textarea is invalid)
            if (document.activeElement !== this.textarea && !this.textarea.contains(document.activeElement)) {
                console.warn('[GeminiHelper] clearTextarea: focus failed, skipping execCommand');
                return;
            }

            document.execCommand('selectAll', false, null);
            document.execCommand('delete', false, null);
        }

        getResponseContainerSelector() {
            // Share pages using different containers
            if (this.isSharePage()) {
                return 'div.content-container';
            }
            return 'infinite-scroller.chat-history';
        }

        getChatContentSelectors() {
            return ['.model-response-container', 'model-response', '.response-container', '[data-message-id]', 'message-content'];
        }

        getUserQuerySelector() {
            return 'user-query';
        }

        extractUserQueryText(element) {
            // Extract the text of .query-text from the user-query element
            const queryText = element.querySelector('.query-text');
            if (queryText) {
                return queryText.textContent?.trim() || '';
            }
            return element.textContent?.trim() || '';
        }

        getExportConfig() {
            return {
                userQuerySelector: 'user-query',
                assistantResponseSelector: 'model-response, .model-response-container .markdown',
                turnSelector: '.conversation-turn',
                useShadowDOM: false,
            };
        }

        supportsScrollLock() {
            return true;
        }

        extractOutline(maxLevel = 6, includeUserQueries = false) {
            const outline = [];
            const container = document.querySelector(this.getResponseContainerSelector());
            if (!container) return outline;

            // If there is no need for users to ask questions, follow the original logic
            if (!includeUserQueries) {
                const headingSelectors = [];
                for (let i = 1; i <= maxLevel; i++) {
                    headingSelectors.push(`h${i}`);
                }

                const headings = container.querySelectorAll(headingSelectors.join(', '));
                headings.forEach((heading) => {
                    const level = parseInt(heading.tagName.charAt(1), 10);
                    if (level <= maxLevel) {
                        outline.push({
                            level,
                            text: heading.textContent.trim(),
                            element: heading,
                        });
                    }
                });

                return outline;
            }

            // Enable user question grouping mode: traverse in DOM order
            const userQuerySelector = this.getUserQuerySelector();
            const headingSelectors = [];
            for (let i = 1; i <= maxLevel; i++) {
                headingSelectors.push(`h${i}`);
            }

            // Build a merge selector
            const combinedSelector = `${userQuerySelector}, ${headingSelectors.join(', ')}`;

            // Use querySelectorAll to get all matching elements in DOM order
            const allElements = container.querySelectorAll(combinedSelector);

            allElements.forEach((element) => {
                const tagName = element.tagName.toLowerCase();

                if (tagName === 'user-query') {
                    // Extract user question text
                    let queryText = this.extractUserQueryText(element);

                    // Truncate long text (up to 30 characters)
                    let isTruncated = false;
                    if (queryText.length > 30) {
                        queryText = queryText.substring(0, 30) + '...';
                        isTruncated = true;
                    }

                    // Add user question node (displayed even if there is no subsequent title)
                    outline.push({
                        level: 0,
                        text: queryText,
                        element: element,
                        isUserQuery: true,
                        isTruncated: isTruncated,
                    });
                } else if (/^h[1-6]$/.test(tagName)) {
                    // title element
                    const level = parseInt(tagName.charAt(1), 10);
                    if (level <= maxLevel) {
                        outline.push({
                            level,
                            text: element.textContent.trim(),
                            element: element,
                        });
                    }
                }
            });

            return outline;
        }

        /**
         * Detect whether the AI is generating a response * Gemini Standard Edition: Check whether the stop icon is displayed in the lower right corner of the input box * @returns {boolean}         */
        isGenerating() {
            const stopBtn = document.querySelector('button[aria-label*="Stop"], button[aria-label*="\\u505c\\u6b62"], mat-icon[fonticon="stop"], [data-test-id="stop-button"], .stop-button');
            if (stopBtn && stopBtn.offsetParent !== null) {
                return true;
            }
            const spinner = document.querySelector('mat-spinner, md-spinner, .loading-spinner, [role="progressbar"], .generating-indicator, .response-loading');
            return spinner && spinner.offsetParent !== null;
        }

        /**
         * Get the currently used model name * Gemini Standard Edition: Extract the model name from the page UI * @returns {string|null}         */
        getModelName() {
            // Get the model name from the first span of .input-area-switch-label
            const switchLabel = document.querySelector('.input-area-switch-label');
            if (switchLabel) {
                const firstSpan = switchLabel.querySelector('span');
                if (firstSpan && firstSpan.textContent) {
                    const text = firstSpan.textContent.trim();
                    if (text.length > 0 && text.length <= 20) {
                        return text;
                    }
                }
            }
            return null;
        }

        // ============= Network monitoring configuration (for background task completion detection) =============

        /**
         * Gemini normal version network monitoring configuration * Since the browser throttles DOM rendering of background tabs, it is necessary to complete the detection task from the network layer through Hook Fetch*/
        getNetworkMonitorConfig() {
            return {
                // Note: Do not use batchexecute, it is a general RPC method and will be called frequently in the background.
                urlPatterns: ['BardFrontendService', 'StreamGenerate'],
                silenceThreshold: 3000,
            };
        }

        // ============= Model Lock Configuration =============
        getDefaultLockSettings() {
            return { enabled: false, keyword: '' };
        }

        getModelSwitcherConfig(keyword) {
            return {
                targetModelKeyword: keyword,
                // Try to match model selector of Gemini regular version
                selectorButtonSelectors: ['.input-area-switch-label', '.model-selector', '[data-test-id="model-selector"]', '[aria-label*="model"]', 'button[aria-haspopup="menu"]'],
                menuItemSelector: '.mode-title, [role="menuitem"], [role="option"]',
                checkInterval: 1000,
                maxAttempts: 15,
                menuRenderDelay: 300,
            };
        }
    }

    /**
     * Gemini Business adapter (business.gemini.google)     */
    class GeminiBusinessAdapter extends SiteAdapter {
        match() {
            return window.location.hostname.includes('business.gemini.google');
        }

        getSiteId() {
            return 'gemini-business';
        }

        getName() {
            return 'Enterprise';
        }

        getThemeColors() {
            return { primary: '#4285f4', secondary: '#34a853' };
        }

        getNewTabUrl() {
            return 'https://business.gemini.google';
        }

        supportsTabRename() {
            return true;
        }

        supportsScrollLock() {
            return true;
        }

        isNewConversation() {
            return !window.location.pathname.includes('/session/');
        }

        /**
         * Get the current session name (for tab renaming) * Get the title of the currently active session from the sidebar in Shadow DOM * @returns {string|null}         */
        getSessionName() {
            // When DOMToolkit penetrates Shadow DOM, complex descendant selectors may not take effect.
            // So iterate through all sessions and find the active one
            const conversations = DOMToolkit.query('.conversation', { all: true, shadow: true });

            for (const conv of conversations) {
                const button = conv.querySelector('button.list-item') || conv.querySelector('button');
                if (!button) continue;

                // Check if it is an active session
                const isActive = button.classList.contains('selected') || button.classList.contains('active') || button.getAttribute('aria-selected') === 'true';

                if (isActive) {
                    const titleEl = button.querySelector('.conversation-title');
                    if (titleEl) {
                        const name = titleEl.textContent?.trim();
                        if (name) return name;
                    }
                }
            }

            // Fallback to base class default implementation (extracted from document.title)
            return super.getSessionName();
        }

        /**
         * Get the current team         */
        getCurrentCid() {
            const currentPath = window.location.pathname;
            const cidMatch = currentPath.match(/\/home\/cid\/([^\/]+)/);
            return cidMatch ? cidMatch[1] : '';
        }

        /**
         * Extract conversation list from sidebar * @returns {Array<{id: string, title: string, url: string, isActive: boolean}>}         */
        getConversationList() {
            // 1. Get the current Team ID (CID)
            let cid = this.getCurrentCid();

            // 2. Find the conversation list
            // Note: When DOMToolkit penetrates Shadow DOM, the descendant selector may not take effect.
            // So use simple selector + subsequent filtering to exclude agents
            const items = DOMToolkit.query('.conversation', { all: true, shadow: true });

            return Array.from(items)
                .map((el) => {
                    // Note: DOMToolkit.query uses the parent parameter, not root
                    const button = el.querySelector('button.list-item') || el.querySelector('button');
                    if (!button) return null;

                    // Extract Session ID from action menu button ID
                    // Session format: menu-8823153884416423953 (pure numbers)
                    // Agent format: menu-deep_research (contains letters/underlines)
                    const menuBtn = button.querySelector('.conversation-action-menu-button');
                    let id = '';
                    if (menuBtn && menuBtn.id && menuBtn.id.startsWith('menu-')) {
                        id = menuBtn.id.replace('menu-', '');
                    }

                    // Key filtering: real session IDs are pure numbers, agent IDs contain letters
                    // For example: Session ID = "452535969834780805", Agent ID = "deep_research"
                    if (!id || !/^\d+$/.test(id)) return null;

                    // Get title
                    const titleEl = button.querySelector('.conversation-title');
                    const title = titleEl ? titleEl.textContent.trim() : '';

                    const isActive = button.classList.contains('selected') || button.classList.contains('active') || button.getAttribute('aria-selected') === 'true';

                    // Build full URL
                    // Format: https://business.gemini.google/home/cid/{cid}/r/session/{id}
                    let url = `https://business.gemini.google/session/${id}`; // Default (if no cid)
                    if (cid) {
                        url = `https://business.gemini.google/home/cid/${cid}/r/session/${id}`;
                    }

                    return {
                        id: id,
                        title: title,
                        url: url,
                        isActive: isActive,
                        cid: cid,
                    };
                })
                .filter((c) => c); // filter out null
        }

        /**
         * Get the sidebar scrollable container * @returns {Element|null}         */
        getSidebarScrollContainer() {
            return DOMToolkit.query('.conversation-list', { shadow: true }) || DOMToolkit.query('mat-sidenav', { shadow: true });
        }

        /**
         * Get the scroll container of the main content area (Gemini Business) * Override the base class method to avoid confusion with the sidebar * @returns {HTMLElement}         */
        getScrollContainer() {
            // Use .chat-mode-scroller precise selector to exclude sidebar
            const container = DOMToolkit.query('.chat-mode-scroller', { shadow: true });

            if (container && container.scrollHeight > container.clientHeight) {
                return container;
            }

            // Fallback to base class
            return super.getScrollContainer();
        }

        /**
         * Get session observer configuration (for sidebar real-time monitoring)*/
        getConversationObserverConfig() {
            const self = this;
            return {
                selector: '.conversation',
                shadow: true,
                extractInfo: (el) => {
                    const button = el.querySelector('button.list-item') || el.querySelector('button');
                    if (!button) return null;

                    const menuBtn = button.querySelector('.conversation-action-menu-button');
                    if (!menuBtn || !menuBtn.id?.startsWith('menu-')) return null;

                    const id = menuBtn.id.replace('menu-', '');
                    if (!/^\d+$/.test(id)) return null; // exclude agents

                    const titleEl = button.querySelector('.conversation-title');
                    const title = titleEl?.textContent?.trim() || '';

                    const cid = self.getCurrentCid();
                    let url = `https://business.gemini.google/home/cid/${cid}/r/session/${id}`;

                    return { id, title, url, cid };
                },
                getTitleElement: (el) => {
                    const button = el.querySelector('button.list-item') || el.querySelector('button');
                    return button?.querySelector('.conversation-title') || el;
                },
            };
        }

        /**
         * Load all sessions * Load more sessions by clicking the "expand" button instead of scrolling * @returns {Promise<void>}         */
        async loadAllConversations() {
            let expandedCount = 0;
            const maxIterations = 20; // Prevent infinite loops

            for (let i = 0; i < maxIterations; i++) {
                // Find all buttons (penetrating Shadow DOM)
                const allBtns = DOMToolkit.query('button.show-more', { all: true, shadow: true }) || [];

                // Filter out unexpanded buttons (icon does not have a more-visible class)
                const expandBtns = allBtns.filter((btn) => {
                    const icon = btn.querySelector('.show-more-icon');
                    // The expanded button icon has more-visible class
                    return icon && !icon.classList.contains('more-visible');
                });

                if (expandBtns.length === 0) {
                    break; // No more buttons to expand
                }

                // Click all expand buttons
                for (const btn of expandBtns) {
                    btn.click();
                    expandedCount++;
                }

                // Wait for session to load
                await new Promise((r) => setTimeout(r, 300));
            }

            if (expandedCount > 0) {
                console.log(`[GeminiBusinessAdapter] Expanded ${expandedCount} session groups`);
            }
        }

        // Exclude Shadow DOM in sidebar (mat-sidenav, mat-drawer)
        shouldInjectIntoShadow(host) {
            return !(host.closest('mat-sidenav') || host.closest('mat-drawer') || host.closest('[class*="bg-sidebar"]'));
        }

        getNewChatButtonSelectors() {
            return ['.chat-button.list-item', 'button[aria-label="New chat"]', 'button[aria-label="\u65b0\u5bf9\u8bdd"]'];
        }

        getWidthSelectors() {
            // Helper function: generate configuration with scoped globalSelector
            // noCenter: Do not add margin-left/right: auto (for container elements)
            const config = (selector, value, extraCss, noCenter = false) => ({
                selector,
                globalSelector: `mat-sidenav-content ${selector}`, // Global styles only apply to the main content area
                property: 'max-width',
                value,
                extraCss,
                noCenter,
            });

            return [
                // Containers are forced to 100% and do not need to be centered (they should fill the available space)
                config('mat-sidenav-content', '100%', undefined, true),
                config('.main.chat-mode', '100%', undefined, true),

                // Content area follows configuration (needs to be centered)
                config('ucs-summary'),
                config('ucs-conversation'),
                config('ucs-search-bar'),
                config('.summary-container.expanded'),
                config('.conversation-container'),

                // Input box container: not centered, use left/right positioning
                config('.input-area-container', undefined, 'left: 0 !important; right: 0 !important;', true),
            ];
        }

        getTextareaSelectors() {
            return ['div.ProseMirror', '.ProseMirror', '[contenteditable="true"]:not([type="search"])', '[role="textbox"]', 'textarea:not([type="search"])'];
        }

        getSubmitButtonSelectors() {
            return ['button[aria-label*="Submit"]', 'button[aria-label*="\u63d0\u4ea4"]', '.send-button', '[data-testid*="send"]'];
        }

        isValidTextarea(element) {
            // exclude search box
            if (element.type === 'search') return false;
            if (element.classList.contains('main-input')) return false;
            if (element.getAttribute('aria-label')?.includes('\u641c\u7d22')) return false;
            if (element.placeholder?.includes('\u641c\u7d22')) return false;
            // Exclude script's own UI
            if (element.classList.contains('prompt-search-input')) return false;
            if (element.id === 'prompt-search') return false;
            if (element.closest('#gemini-helper-panel')) return false;

            // Must be contenteditable or ProseMirror
            const isVisible = element.offsetParent !== null;
            const isContentEditable = element.getAttribute('contenteditable') === 'true';
            const isProseMirror = element.classList.contains('ProseMirror');
            return isVisible && (isContentEditable || isProseMirror || element.tagName === 'TEXTAREA');
        }

        findTextarea() {
            // Find in Shadow DOM using DOMToolkit.query + filter
            // The filter parameter implements the verification logic of isValidTextarea
            const element = DOMToolkit.query(this.getTextareaSelectors(), {
                shadow: true,
                filter: (el) => this.isValidTextarea(el),
            });

            if (element) {
                this.textarea = element;
                return element;
            }
            return super.findTextarea();
        }

        insertPrompt(content) {
            return new Promise((resolve) => {
                const tryInsert = () => {
                    // Get it again to prevent the elements from becoming invalid after cutting the page.
                    const editor = this.textarea || this.findTextarea();

                    if (!editor) {
                        console.warn('GeminiBusinessAdapter: Editor not found during insert.');
                        resolve(false);
                        return;
                    }

                    this.textarea = editor; // Update citation
                    editor.click();
                    this.focusElement(editor);

                    // Wait a short while and then try inserting
                    setTimeout(() => {
                        try {
                            // Select all first
                            document.execCommand('selectAll', false, null);
                            // Insert new content
                            const success = document.execCommand('insertText', false, content);
                            if (!success) throw new Error('execCommand returned false');
                            resolve(true);
                        } catch (e) {
                            // Method 2: Directly manipulate the DOM (downgrade solution)
                            let p = editor.querySelector('p');
                            if (!p) {
                                p = document.createElement('p');
                                editor.appendChild(p);
                            }

                            p.textContent = content;

                            // Trigger various events to notify ProseMirror updates
                            const inputEvent = new InputEvent('input', {
                                bubbles: true,
                                cancelable: true,
                                inputType: 'insertText',
                                data: content,
                            });
                            editor.dispatchEvent(inputEvent);
                            editor.dispatchEvent(new Event('change', { bubbles: true }));

                            // Try to trigger keyup event
                            editor.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
                            resolve(true);
                        }
                    }, 100);
                };

                if (this.textarea && document.body.contains(this.textarea)) {
                    tryInsert();
                } else {
                    // Polling to wait for an element to appear
                    let attempts = 0;
                    const maxAttempts = 15;
                    const checkInterval = setInterval(() => {
                        attempts++;
                        if (this.findTextarea()) {
                            clearInterval(checkInterval);
                            tryInsert();
                        } else if (attempts >= maxAttempts) {
                            clearInterval(checkInterval);
                            resolve(false);
                        }
                    }, 500);
                }
            });
        }

        clearTextarea() {
            if (!this.textarea) return;

            // Verify that the element is still in the DOM
            if (!this.textarea.isConnected) {
                this.textarea = null;
                return;
            }

            this.focusElement(this.textarea);
            // Shadow DOM scenario: no strict focus checking, just checking whether the element is still in the DOM
            // isConnected has been checked and executed directly

            document.execCommand('selectAll', false, null);
            // Insert zero-width spaces to replace old content (fix the problem of inputting first letters in Chinese)
            document.execCommand('insertText', false, '\u200B');
        }

        // Normal clear (no zero-width characters inserted)
        clearTextareaNormal() {
            if (!this.textarea) return;

            // Verify that the element is still in the DOM
            if (!this.textarea.isConnected) {
                this.textarea = null;
                return;
            }

            this.textarea.focus();
            // Shadow DOM scenario: no strict focus checking, just checking whether the element is still in the DOM
            // isConnected has been checked and executed directly

            document.execCommand('selectAll', false, null);
            document.execCommand('delete', false, null);
        }

        afterPropertiesSet(options = {}) {
            // Save configuration state for use by other methods
            this.clearOnInit = options.clearOnInit;

            // 1. Call the base class general logic (processing model locking)
            super.afterPropertiesSet(options);

            // 2. Handle the initial cleanup unique to the Enterprise Edition (if model locking is not enabled or the model is locked, perform it here first just in case)
            // Note: If lockModel is triggered, the lockModel callback will be executed again.
            if (this.clearOnInit) {
                this.clearTextarea();
            }
        }

        // Override lockModel to handle post-lock cleanup
        lockModel(keyword, onSuccess = null) {
            super.lockModel(keyword, () => {
                // Execute the incoming callback
                if (onSuccess) onSuccess();

                // Perform enterprise-specific cleanup: Re-insert zero-width characters after locking model Fix Chinese input
                // The delay here is to wait for the UI to refresh (switching models will cause the input box to be rebuilt or reset)
                if (this.clearOnInit) {
                    setTimeout(() => this.clearTextarea(), 300);
                }
            });
        }

        /**
         * Detect if the AI is generating a response * Gemini Business: Check for "Stop" button or loading indicator in Shadow DOM * @returns {boolean}         */
        isGenerating() {
            // Search the Shadow DOM recursively
            const findInShadow = (root, depth = 0) => {
                if (depth > 10) return false;

                // Check current level
                const stopButton = root.querySelector('button[aria-label*="Stop"], button[aria-label*="\u505c\u6b62"], ' + '[data-test-id="stop-button"], .stop-button, md-icon-button[aria-label*="Stop"]');
                if (stopButton && stopButton.offsetParent !== null) {
                    return true;
                }

                const spinner = root.querySelector('mat-spinner, md-spinner, .loading-spinner, [role="progressbar"], ' + '.generating-indicator, .response-loading');
                if (spinner && spinner.offsetParent !== null) {
                    return true;
                }

                // Recursive Search Shadow DOM
                const elements = root.querySelectorAll('*');
                for (const el of elements) {
                    if (el.shadowRoot) {
                        if (findInShadow(el.shadowRoot, depth + 1)) {
                            return true;
                        }
                    }
                }
                return false;
            };

            return findInShadow(document);
        }

        /**
         * Get the currently used model name * Gemini Business: Extract the model name from Shadow DOM * @returns {string|null}         */
        getModelName() {
            // Recursively search the Shadow DOM for a model selector
            const findInShadow = (root, depth = 0) => {
                if (depth > 10) return null;

                // Check model selector
                const modelSelectors = ['#model-selector-menu-anchor', '.action-model-selector', '.model-selector', '[data-test-id="model-selector"]', '.current-model'];

                for (const selector of modelSelectors) {
                    const el = root.querySelector(selector);
                    if (el && el.textContent) {
                        const text = el.textContent.trim();
                        // Extract model keywords (supports those with version numbers such as "2.5 Pro", and also supports those without version numbers such as "automatic")
                        const modelMatch = text.match(/(\d+\.\?\d*\s*)?(Pro|Flash|Ultra|Nano|Gemini|auto|\u81ea\u52a8)/i);
                        if (modelMatch) {
                            return modelMatch[0].trim();
                        }
                        if (text.length <= 20 && text.length > 0) {
                            return text;
                        }
                    }
                }

                // Recursive Search Shadow DOM
                const elements = root.querySelectorAll('*');
                for (const el of elements) {
                    if (el.shadowRoot) {
                        const result = findInShadow(el.shadowRoot, depth + 1);
                        if (result) return result;
                    }
                }
                return null;
            };

            return findInShadow(document);
        }

        // ============= Model Lock Configuration =============

        getDefaultLockSettings() {
            return { enabled: true, keyword: '3 Pro' };
        }

        getModelSwitcherConfig(keyword) {
            return {
                targetModelKeyword: keyword || '3 Pro',
                selectorButtonSelectors: ['#model-selector-menu-anchor', '.action-model-selector'],
                menuItemSelector: 'md-menu-item',
                checkInterval: 1500,
                maxAttempts: 20,
                menuRenderDelay: 500,
            };
        }

        getResponseContainerSelector() {
            // Gemini Business uses Shadow DOM, returning an empty string indicates that special processing is required
            return '';
        }

        getChatContentSelectors() {
            return [
                '.model-response-container',
                '.message-content',
                '[data-message-id]', // Common message identifiers
                'ucs-conversation-message', // Enterprise Edition specific
                '.conversation-message',
            ];
        }

        /**
         * Get export configuration * Gemini Business uses Shadow DOM, which requires special processing*/
        getExportConfig() {
            return {
                userQuerySelector: '.question-block',
                assistantResponseSelector: 'ucs-summary',
                turnSelector: '.turn',
                useShadowDOM: true,
                // Custom extraction function (because of the complex nested structure of Shadow DOM)
                extractUserText: (el) => this.extractUserQueryText(el),
                extractAssistantContent: (el) => this.extractSummaryContent(el),
            };
        }

        /**
         * Extract DOM elements from ucs-summary elements that can be used in htmlToMarkdown * Gemini Business uses multi-layer Shadow DOM and requires recursive search * @param {Element} ucsSummary - ucs-summary element * @returns {Element|null} - DOM element available for htmlToMarkdown*/
        extractSummaryContent(ucsSummary) {
            // Recursively find .markdown-document in Shadow DOM
            const findMarkdownDocument = (root, depth = 0) => {
                if (depth > 10 || !root) return null;

                // If root itself has a shadowRoot, enter it first
                const shadowRoot = root.shadowRoot || (root.nodeType === 11 ? root : null);
                const searchRoot = shadowRoot || root;

                // Find .markdown-document at the current level
                if (searchRoot.querySelector) {
                    const markdownDoc = searchRoot.querySelector('.markdown-document');
                    if (markdownDoc) return markdownDoc;
                }

                // Recursively search the Shadow DOM for child elements
                const elements = searchRoot.querySelectorAll?.('*') || [];
                for (const el of elements) {
                    if (el.shadowRoot) {
                        const found = findMarkdownDocument(el.shadowRoot, depth + 1);
                        if (found) return found;
                    }
                }

                return null;
            };

            return findMarkdownDocument(ucsSummary);
        }

        /**
         * Get the selector of the user question element * Gemini Business: .question-block is a container for user questions*/
        getUserQuerySelector() {
            return '.question-block';
        }

        /**
         * Extract text from user question element * Gemini Business: Text is in Shadow DOM of ucs-fast-markdown * @param {Element} element .question-block element * @returns {string}         */
        extractUserQueryText(element) {
            // Find ucs-fast-markdown elements
            const markdown = element.querySelector('ucs-fast-markdown');
            if (!markdown || !markdown.shadowRoot) {
                return element.textContent?.trim() || '';
            }

            // Find full text in Shadow DOM
            // Structure: <div><div class="markdown-document"><p><span>Text</span></p>...</div></div>
            // NOTE: User questions may contain multiple <p> paragraphs, all text needs to be fetched
            const markdownDoc = markdown.shadowRoot.querySelector('.markdown-document');
            if (markdownDoc) {
                return markdownDoc.textContent?.trim() || '';
            }

            return element.textContent?.trim() || '';
        }

        /**
         * Extract the outline (title list) from the page * @param {number} maxLevel Maximum title level (1-6) * @param {boolean} includeUserQueries Whether to include user questions * @returns {Array<{level: number, text: string, element: Element|null, isUserQuery?: boolean}>}         */
        extractOutline(maxLevel = 6, includeUserQueries = false) {
            const outline = [];

            if (!includeUserQueries) {
                // Original logic: only extract the title
                this.findHeadingsInShadowDOM(document, outline, maxLevel, 0);
                return outline;
            }

            // Enable user question grouping mode
            // Strategy: Traverse in rounds. The structure is ucs-conversation -> shadowRoot -> .main -> .turn
            // Each .turn contains .question-block (user question) and ucs-summary (AI reply)

            // 1. Find the ucs-conversation element
            const ucsConversation = DOMToolkit.query('ucs-conversation', { shadow: true });
            if (!ucsConversation || !ucsConversation.shadowRoot) {
                // Fallback: If ucs-conversation is not found, use the original logic
                this.findHeadingsInShadowDOM(document, outline, maxLevel, 0);
                return outline;
            }

            // 2. Find all .turn under .main in the Shadow Root of ucs-conversation
            const main = ucsConversation.shadowRoot.querySelector('.main');
            if (!main) {
                this.findHeadingsInShadowDOM(document, outline, maxLevel, 0);
                return outline;
            }

            const turnContainers = main.querySelectorAll('.turn');

            // 3. Traverse each round
            turnContainers.forEach((turn) => {
                // 3.1 Find user questions in rounds (.question-block)
                const questionBlock = turn.querySelector('.question-block');
                if (questionBlock) {
                    let queryText = this.extractUserQueryText(questionBlock);
                    let isTruncated = false;
                    if (queryText.length > 30) {
                        queryText = queryText.substring(0, 30) + '...';
                        isTruncated = true;
                    }
                    outline.push({
                        level: 0,
                        text: queryText,
                        element: questionBlock,
                        isUserQuery: true,
                        isTruncated: isTruncated,
                    });
                }

                // 3.2 Find title in round's ucs-summary (recursively into Shadow DOM)
                const ucsSummary = turn.querySelector('ucs-summary');
                if (ucsSummary) {
                    const turnHeadings = [];
                    this.findHeadingsInShadowDOM(ucsSummary, turnHeadings, maxLevel, 0);
                    turnHeadings.forEach((h) => outline.push(h));
                }
            });

            return outline;
        }

        // Find headers recursively in Shadow DOM
        findHeadingsInShadowDOM(root, outline, maxLevel, depth) {
            if (depth > 15) return;

            // If an element with shadowRoot is passed in (such as ucs-summary), first enter its Shadow Root
            if (root.shadowRoot) {
                this.findHeadingsInShadowDOM(root.shadowRoot, outline, maxLevel, depth);
                return; // Already recursive in shadowRoot, no need to deal with root itself
            }

            // Find headings (h1-h6) at the current level
            if (root !== document) {
                const headingSelector = Array.from({ length: maxLevel }, (_, i) => `h${i + 1}`).join(', ');
                try {
                    const headings = root.querySelectorAll(headingSelector);
                    headings.forEach((heading) => {
                        // Only match titles containing data-markdown-start-index (excluding non-AI reply content such as logos)
                        // The title may contain multiple spans, and you need to traverse all spans and splice the text
                        const spans = heading.querySelectorAll('span[data-markdown-start-index]');
                        if (spans.length > 0) {
                            const level = parseInt(heading.tagName[1], 10);
                            const text = Array.from(spans)
                                .map((s) => s.textContent.trim())
                                .join('');
                            if (text) {
                                outline.push({ level, text, element: heading });
                            }
                        }
                    });
                } catch (e) {
                    // Ignore selector errors
                }
            }

            // Recursively search Shadow DOM
            const allElements = root.querySelectorAll('*');
            for (const el of allElements) {
                if (el.shadowRoot) {
                    this.findHeadingsInShadowDOM(el.shadowRoot, outline, maxLevel, depth + 1);
                }
            }
        }

        /**
         * Simulate clicking native settings to switch themes (for Gemini Business)         * @param {'light'|'dark'} targetMode
         */
        async toggleTheme(targetMode) {
            console.log(`[GeminiBusinessAdapter] Attempting to switch theme to: ${targetMode}`);

            // 1. Start violent stealth mode (JS forces hiding every frame)
            // CSS injection may fail due to priority or Shadow DOM isolation. JS is the safest way to force modification of inline styles.
            let stopSuppression = false;
            const suppressMenu = () => {
                if (stopSuppression) return;

                // Find all possible menu containers
                try {
                    const menus = DOMToolkit.query('.menu[popover], md-menu-surface, .mat-menu-panel, [role="menu"]', {
                        all: true,
                        shadow: true,
                    });
                    menus.forEach((el) => {
                        // Forced to hide, no room left
                        if (el.style.opacity !== '0') {
                            el.style.setProperty('opacity', '0', 'important');
                            el.style.setProperty('visibility', 'hidden', 'important');
                            el.style.setProperty('pointer-events', 'none', 'important');
                        }
                    });
                } catch (e) {
                    // Ignore errors during suppression
                }

                requestAnimationFrame(suppressMenu);
            };
            suppressMenu();

            // Also add an insurance policy to the whole situation
            document.body.classList.add('gh-stealth-mode');

            try {
                // 2. Find and click the Settings button
                const settingsBtn = DOMToolkit.query('#settings-menu-anchor', { shadow: true });

                if (!settingsBtn) {
                    console.error('[GeminiBusinessAdapter] Settings button not found (#settings-menu-anchor)');
                    const fallbackBtn = DOMToolkit.query('.setting-btn', { shadow: true });
                    if (fallbackBtn) {
                        if (typeof fallbackBtn.click === 'function') fallbackBtn.click();
                        else
                            fallbackBtn.dispatchEvent(
                                new MouseEvent('click', {
                                    bubbles: true,
                                    cancelable: true,
                                    view: window,
                                }),
                            );
                    } else {
                        return false;
                    }
                } else {
                    if (typeof settingsBtn.click === 'function') {
                        settingsBtn.click();
                    } else {
                        settingsBtn.dispatchEvent(
                            new MouseEvent('click', {
                                bubbles: true,
                                cancelable: true,
                                view: window,
                            }),
                        );
                    }
                }

                // 3. Wait for the menu to pop up and click on the target
                let attempts = 0;
                const findAndClickOption = () => {
                    const targetIcon = targetMode === 'dark' ? 'dark_mode' : 'light_mode';

                    // Query all md-primary-tab in the document
                    const tabs = DOMToolkit.query('md-primary-tab', { all: true, shadow: true });

                    for (const tab of tabs) {
                        const icon =
                            tab.querySelector('md-icon') ||
                            DOMToolkit.query('md-icon', {
                                root: tab,
                                shadow: true,
                            });
                        if (icon && icon.textContent.trim() === targetIcon) {
                            console.log(`[GeminiBusinessAdapter] Found target option: ${targetIcon}`);
                            tab.click();
                            return true;
                        }
                    }
                    return false;
                };

                return await new Promise((resolve) => {
                    const interval = setInterval(() => {
                        attempts++;
                        if (findAndClickOption()) {
                            clearInterval(interval);
                            resolve(true);
                        } else if (attempts > 20) {
                            // Timeout 2s
                            clearInterval(interval);
                            console.error('[GeminiBusinessAdapter] Target theme option not found');
                            resolve(false);
                            // Try clicking settings again to close if failed
                            if (settingsBtn && typeof settingsBtn.click === 'function') settingsBtn.click();
                        }
                    }, 100);
                });
            } finally {
                // stop violence suppression
                stopSuppression = true;
                // Delay removal of incognito mode
                setTimeout(() => {
                    document.body.classList.remove('gh-stealth-mode');
                }, 200);
            }
        }
    }

    /**
     * Tab Rename Manager * Automatically update browser tab titles based on the current conversation name*/
    class TabRenameManager {
        constructor(adapter, settings, i18nFunc = null) {
            this.adapter = adapter;
            this.settings = settings;
            this.t = i18nFunc || ((key) => key);
            this.lastSessionName = null;
            this.intervalId = null;
            this.networkMonitor = null;
            this.isRunning = false;

            // AI generated state (simplified state machine)
            // 'idle' | 'generating' | 'completed'
            this._aiState = 'idle';
            this._lastAiState = 'idle';

            // Whether the user has seen the generation completion in the foreground (used to avoid false notifications)
            this._userSawCompletion = false;
            this._boundVisibilityHandler = this._onVisibilityChange.bind(this);
            this._blinkInterval = null;
            this._originalTitle = '';
        }

        /**
         * Start automatic renaming         */
        start() {
            if (this.isRunning) return;
            if (!this.adapter.supportsTabRename()) return;

            this.isRunning = true;
            this.updateTabName();

            // Start network monitoring (for background detection)
            this._networkConfig = this.adapter.getNetworkMonitorConfig?.();
            if (typeof NetworkMonitor !== 'undefined' && this._networkConfig) {
                this._initNetworkMonitor();
                // Monitor page visibility changes to track whether the user sees the completion status
                document.addEventListener('visibilitychange', this._boundVisibilityHandler);
            }

            // Update tab title regularly
            const intervalMs = (this.settings.tabSettings?.renameInterval || 5) * 1000;
            this.intervalId = setInterval(() => this.updateTabName(), intervalMs);
        }

        /**
         * Initialize network monitoring*/
        _initNetworkMonitor() {
            if (this.networkMonitor || !this._networkConfig) return;

            this.networkMonitor = new NetworkMonitor({
                urlPatterns: this._networkConfig.urlPatterns,
                silenceThreshold: this._networkConfig.silenceThreshold || 3000,
                onStart: () => this._setAiState('generating'),
                onComplete: () => this._onAiComplete(),
            });
            this.networkMonitor.start();
        }

        /**
         * Set AI status*/
        _setAiState(state) {
            this._lastAiState = this._aiState;
            this._aiState = state;
        }

        /**
         * Page visibility change processing * Used to track whether the user has seen the generation completion in the foreground*/
        _onVisibilityChange() {
            // When the user switches pages (whether entering or leaving), check the DOM state
            // If it's being generated but the DOM shows it's completed, the user sees the completion status
            if (this._aiState === 'generating' && !this.adapter.isGenerating()) {
                this._userSawCompletion = true;
            }
        }

        /**
         * AI task completion processing (triggered by NetworkMonitor)*/
        _onAiComplete() {
            const wasGenerating = this._aiState === 'generating';
            this._setAiState('completed');

            // Check if notification should be sent
            // 1. Must be completed from the generated state
            // 2. The user has not seen the completion status in the foreground
            // 3. Either in the background, or with "Also notified in the foreground" turned on
            const notifyWhenFocused = this.settings.tabSettings?.notifyWhenFocused;
            const shouldNotify = wasGenerating && !this._userSawCompletion && (document.hidden || notifyWhenFocused);
            if (shouldNotify) {
                this._sendCompletionNotification();
            }

            // reset state
            this._userSawCompletion = false;

            // Force update of tab title
            this.updateTabName(true);
        }

        /**
         * Send completion notification         */
        _sendCompletionNotification() {
            const tabSettings = this.settings.tabSettings || {};

            if (tabSettings.showNotification && typeof GM_notification !== 'undefined') {
                GM_notification({
                    title: this.t('notificationTitle').replace('{site}', this.adapter.getName()),
                    text: this.lastSessionName || this.t('notificationBody'),
                    timeout: 5000,
                    highlight: true,
                    silent: true, // Disable system notification sounds, controlled separately by the "Notification Sound" switch
                    onclick: () => window.focus(),
                });
            }

            // Blink tab title when hidden to flash taskbar
            if (document.hidden) {
                this._startTitleBlinking();
            }

            // Play notification sounds (independent of desktop notifications, effective immediately without refreshing)
            if (tabSettings.notificationSound) {
                this._playNotificationSound();
            }

            if (tabSettings.autoFocus) {
                window.focus();
            }
        }

        /**
         * Start flashing the tab title when the tab is in the background         */
        _startTitleBlinking() {
            if (this._blinkInterval) return;

            this._originalTitle = document.title;
            let showAlert = true;
            const notificationTitle = this.t('notificationTitle').replace('{site}', this.adapter.getName());
            
            this._blinkInterval = setInterval(() => {
                document.title = showAlert ? `🔔 ${notificationTitle}` : this._originalTitle;
                showAlert = !showAlert;
            }, 1000);

            // Visibility / focus event listener to stop blinking
            const stopBlinking = () => {
                if (!document.hidden) {
                    clearInterval(this._blinkInterval);
                    this._blinkInterval = null;
                    document.title = this._originalTitle;
                    document.removeEventListener('visibilitychange', stopBlinking);
                    window.removeEventListener('focus', stopBlinking);
                }
            };
            document.addEventListener('visibilitychange', stopBlinking);
            window.addEventListener('focus', stopBlinking);
        }

        /**
         * Play notification sounds * Use GM_xmlhttpRequest to bypass CSP restrictions*/
        _playNotificationSound() {
            const SOUND_URL = 'https://v0.app/chat-static/assets/sfx/streaming-complete-v2.mp3';

            // If there is already a cached blob URL, play it directly
            if (this._notificationAudioBlobUrl) {
                this._playAudioFromUrl(this._notificationAudioBlobUrl);
                return;
            }

            // First time: Using GM_xmlhttpRequest to download audio to bypass CSP
            if (typeof GM_xmlhttpRequest !== 'undefined') {
                GM_xmlhttpRequest({
                    method: 'GET',
                    url: SOUND_URL,
                    responseType: 'blob',
                    onload: (response) => {
                        if (response.status === 200 && response.response) {
                            // Create Blob URL and cache
                            this._notificationAudioBlobUrl = URL.createObjectURL(response.response);
                            this._playAudioFromUrl(this._notificationAudioBlobUrl);
                        }
                    },
                    onerror: () => {
                        // Download failed, processed silently
                    },
                });
            }
        }

        /**
         * Play audio from URL*/
        _playAudioFromUrl(url) {
            try {
                if (!this._notificationAudio) {
                    this._notificationAudio = new Audio();
                }
                // Use user-set volume, default 0.5
                const volume = this.settings.tabSettings?.notificationVolume ?? 0.5;
                this._notificationAudio.volume = Math.max(0.1, Math.min(1.0, volume));
                this._notificationAudio.src = url;
                this._notificationAudio.currentTime = 0;
                this._notificationAudio.play().catch(() => {
                    // Ignore playback failure
                });
            } catch (e) {
                // ignore errors
            }
        }

        /**
         * Get whether it is currently being generated*/
        _isGenerating() {
            // If completion is confirmed, return false
            if (this._aiState === 'completed') return false;
            // Otherwise combine network status and DOM detection
            return this._aiState === 'generating' || this.adapter.isGenerating();
        }

        /**
         * Stop network monitoring*/
        _stopNetworkMonitor() {
            if (this.networkMonitor) {
                this.networkMonitor.stop();
                this.networkMonitor = null;
            }
        }

        /**
         * Stop automatic renaming*/
        stop() {
            if (!this.isRunning) return;

            this.isRunning = false;

            if (this.intervalId) {
                clearInterval(this.intervalId);
                this.intervalId = null;
            }

            // Remove visibility listener
            document.removeEventListener('visibilitychange', this._boundVisibilityHandler);

            this._stopNetworkMonitor();
        }

        /**
         * Update detection frequency*/
        setInterval(intervalSeconds) {
            if (!this.isRunning) return;

            const intervalMs = intervalSeconds * 1000;
            if (this.intervalId) {
                clearInterval(this.intervalId);
            }
            this.intervalId = setInterval(() => this.updateTabName(), intervalMs);
        }

        /**
         * Switch privacy mode*/
        togglePrivacyMode() {
            const tabSettings = this.settings.tabSettings || {};
            tabSettings.privacyMode = !tabSettings.privacyMode;
            this.settings.tabSettings = tabSettings;
            this.updateTabName(true);
            return tabSettings.privacyMode;
        }

        /**
         * Update tab name*/
        updateTabName(force = false) {
            if (!this.adapter.supportsTabRename()) return;

            const tabSettings = this.settings.tabSettings || {};

            // privacy mode
            if (tabSettings.privacyMode) {
                document.title = tabSettings.privacyTitle || 'Google';
                return;
            }

            // Get the session name (prevents reading tainted titles)
            const sessionName = this._getCleanSessionName(tabSettings);

            // Check build status
            const isGenerating = this._isGenerating();

            // Status change notification for DOM detection (only for sites without network monitoring)
            const notifyWhenFocused = tabSettings.notifyWhenFocused;
            if (this._lastAiState === 'generating' && !isGenerating && (document.hidden || notifyWhenFocused) && this._aiState !== 'completed') {
                this._sendCompletionNotification();
            }
            this._lastAiState = isGenerating ? 'generating' : 'idle';

            // Build title
            const statusPrefix = tabSettings.showStatus !== false ? (isGenerating ? '⏳ ' : '✅ ') : '';

            const format = tabSettings.titleFormat || '{status}{title}';
            const modelName = format.includes('{model}') ? this.adapter.getModelName() || '' : '';

            let finalTitle = format
                .replace('{status}', statusPrefix)
                .replace('{title}', sessionName || this.adapter.getName())
                .replace('{model}', modelName ? `[${modelName}] ` : '')
                .replace(/\s+/g, ' ')
                .trim();

            if (finalTitle && (force || finalTitle !== document.title)) {
                document.title = finalTitle;
            }
        }

        /**
         * Get clean session names (filter tainted titles)*/
        _getCleanSessionName(tabSettings) {
            // New conversation page: Clear old conversation titles to avoid using previous titles
            if (this.adapter.isNewConversation()) {
                this.lastSessionName = null;
                return null;
            }

            let sessionName = this.adapter.getSessionName();

            // Detect contamination
            const isPolluted = (name) => {
                if (!name) return false;
                if (/^[⏳✅]/.test(name)) return true;
                if (/\[[\w\s.]+\]/.test(name)) return true;
                if (name === (tabSettings.privacyTitle || 'Google')) return true;
                return false;
            };

            // If a valid and non-polluted header is obtained, update the cache and return
            if (sessionName && !isPolluted(sessionName)) {
                this.lastSessionName = sessionName;
                return sessionName;
            }

            // Otherwise return the cached header (may be null)
            return this.lastSessionName;
        }

        /**
         * Get current status*/
        isActive() {
            return this.isRunning;
        }
    }

    /**
     * Site Registry * Manages all site adapters and provides a unified access interface*/
    class SiteRegistry {
        constructor() {
            this.adapters = [];
            this.currentAdapter = null;
        }

        // Register adapter
        register(adapter) {
            this.adapters.push(adapter);
        }

        // Detect and return matching adapters
        detect() {
            for (const adapter of this.adapters) {
                if (adapter.match()) {
                    this.currentAdapter = adapter;
                    return adapter;
                }
            }
            return null;
        }

        // Get the current adapter
        getCurrent() {
            return this.currentAdapter;
        }
    }

    // ==================== Core logic ====================

    // HTML creation function (using DOMToolkit)
    function createElement(tag, properties = {}, textContent = '') {
        return DOMToolkit.create(tag, properties, textContent);
    }

    // Clear element content (using DOMToolkit)
    function clearElement(element) {
        DOMToolkit.clear(element);
    }

    /**
     * Global Toast prompt function * @param {string} message prompt message * @param {number} duration display duration (ms)*/
    function showToast(message, duration = 2000) {
        const existing = document.querySelector('.gemini-toast');
        if (existing) existing.remove();
        const toast = createElement('div', { className: 'gemini-toast' }, message);
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'toastSlideIn 0.3s reverse';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    /**
     * Page width style manager * Responsible for dynamically injecting and removing page width styles, supporting Shadow DOM*/
    class WidthStyleManager {
        constructor(siteAdapter, widthConfig) {
            this.siteAdapter = siteAdapter;
            this.widthConfig = widthConfig;
            this.styleElement = null;
            this.processedShadowRoots = new WeakSet();
            this.observer = null;
            this.shadowCheckInterval = null;
        }

        apply() {
            // 1. Process the main document style
            if (this.styleElement) {
                this.styleElement.remove();
                this.styleElement = null;
            }

            const css = this.generateCSS();

            if (this.widthConfig && this.widthConfig.enabled) {
                this.styleElement = document.createElement('style');
                this.styleElement.id = 'gemini-helper-width-styles';
                this.styleElement.textContent = css;
                document.head.appendChild(this.styleElement);

                // Start Shadow DOM injection logic
                this.startShadowInjection(css);
            } else {
                // If disabled, also clean up the styles in Shadow DOM
                this.stopShadowInjection();
                this.clearShadowStyles();
            }
        }

        generateCSS() {
            const globalWidth = `${this.widthConfig.value}${this.widthConfig.unit}`;
            const selectors = this.siteAdapter.getWidthSelectors();
            return selectors
                .map((config) => {
                    const { selector, globalSelector, property, value, extraCss, noCenter } = config;
                    const params = {
                        finalWidth: value || globalWidth,
                        targetSelector: globalSelector || selector, // Prefer using global specific selectors
                        property,
                        extra: extraCss || '',
                        centerCss: noCenter ? '' : 'margin-left: auto !important; margin-right: auto !important;',
                    };
                    return `${params.targetSelector} { ${params.property}: ${params.finalWidth} !important; ${params.centerCss} ${params.extra} }`;
                })
                .join('\n');
        }

        updateConfig(widthConfig) {
            this.widthConfig = widthConfig;
            this.apply();
        }

        // ============= Shadow DOM support =============

        startShadowInjection(css) {
            // Shadow CSS needs to be regenerated because globalSelector with ancestor cannot be used
            // Shadow DOM must use the original selector internally, but contain the same style rules
            const shadowCss = this.generateShadowCSS();

            // Perform a full inspection immediately
            this.injectToAllShadows(shadowCss);

            // Use a timer to check periodically
            if (this.shadowCheckInterval) clearInterval(this.shadowCheckInterval);
            this.shadowCheckInterval = setInterval(() => {
                this.injectToAllShadows(shadowCss);
            }, 1000);
        }

        generateShadowCSS() {
            const globalWidth = `${this.widthConfig.value}${this.widthConfig.unit}`;
            const selectors = this.siteAdapter.getWidthSelectors();
            return selectors
                .map((config) => {
                    const { selector, property, value, extraCss, noCenter } = config;
                    // Only original selectors (without parent restrictions) are used in Shadow DOM, and security is ensured by JS filtering.
                    const finalWidth = value || globalWidth;
                    const extra = extraCss || '';
                    const centerCss = noCenter ? '' : 'margin-left: auto !important; margin-right: auto !important;';
                    return `${selector} { ${property}: ${finalWidth} !important; ${centerCss} ${extra} }`;
                })
                .join('\n');
        }

        stopShadowInjection() {
            if (this.shadowCheckInterval) {
                clearInterval(this.shadowCheckInterval);
                this.shadowCheckInterval = null;
            }
        }

        injectToAllShadows(css) {
            if (!document.body) return;

            const siteAdapter = this.siteAdapter;
            const processedShadowRoots = this.processedShadowRoots;

            // Use DOMToolkit.walkShadowRoots to traverse all Shadow Roots
            DOMToolkit.walkShadowRoots((shadowRoot, host) => {
                // Check if it should be injected into this Shadow DOM (filtered via Adapter, e.g. to exclude sidebar)
                if (host && !siteAdapter.shouldInjectIntoShadow(host)) {
                    return;
                }

                // Use DOMToolkit.cssToShadow to inject styles
                DOMToolkit.cssToShadow(shadowRoot, css, 'gemini-helper-width-shadow-style');
                processedShadowRoots.add(shadowRoot);
            });
        }

        clearShadowStyles() {
            if (!document.body) return;

            const processedShadowRoots = this.processedShadowRoots;

            // Use DOMToolkit.walkShadowRoots to traverse all Shadow Roots
            DOMToolkit.walkShadowRoots((shadowRoot) => {
                const style = shadowRoot.getElementById('gemini-helper-width-shadow-style');
                if (style) style.remove();
                processedShadowRoots.delete(shadowRoot);
            });
        }
    }

    // ==================== Markdown rendering fixer ====================
    /**
     * Markdown bold rendering fixer * Fix the problem that **text** is not correctly rendered as bold in the response of Gemini normal version * Use DOM API to operate TextNode*/
    class MarkdownFixer {
        #processedNodes = new WeakSet();
        #stopObserver = null;
        #enabled = false;

        constructor() { }

        /**
         * Start the repairer * 1. Repair all existing paragraphs (history messages) * 2. Listen for new paragraphs (new messages/streaming output)*/
        start() {
            if (this.#enabled) return;
            this.#enabled = true;

            // Repair all existing paragraphs
            const paragraphs = DOMToolkit.query('message-content p', { all: true });
            paragraphs.forEach((p) => this.fixParagraph(p));

            // Monitor new paragraphs
            this.#stopObserver = DOMToolkit.each('message-content p', (p, isNew) => {
                if (isNew) this.fixParagraph(p);
            });
        }

        /**
         * Stop the fixer*/
        stop() {
            if (!this.#enabled) return;
            this.#enabled = false;
            if (this.#stopObserver) {
                this.#stopObserver();
                this.#stopObserver = null;
            }
        }

        /**
         * Fix a single paragraph * @param {HTMLElement} p paragraph element*/
        fixParagraph(p) {
            if (this.#processedNodes.has(p)) return;
            this.#processedNodes.add(p);

            // Try the cross-node fix first (handling the case where ** spans <b> tags)
            this.fixCrossNodeBold(p);

            // Then process the bold within a single node (the part that is not processed across nodes)
            const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null, false);
            const nodesToProcess = [];

            while (walker.nextNode()) {
                const textNode = walker.currentNode;
                if (this.shouldSkip(textNode)) continue;
                if (textNode.textContent.includes('**')) {
                    nodesToProcess.push(textNode);
                }
            }

            nodesToProcess.forEach((node) => this.processTextNode(node));
        }

        /**
         * Fix cross-node bolding * Strategy 1: Expand <b>text</b> to **text** * Strategy 2: Handle **<span>text</span>** such cross-element bold mark * @param {HTMLElement} p paragraph element*/
        fixCrossNodeBold(p) {
            // Strategy 1: Find all <b> tags in the paragraph and expand them to **text**
            const boldTags = Array.from(p.querySelectorAll('b'));
            boldTags.forEach((bTag) => {
                // Skip <b> tags within code/pre
                if (this.isInsideProtectedArea(bTag)) return;

                try {
                    // Create document fragment: ** + original content + **
                    const fragment = document.createDocumentFragment();
                    fragment.appendChild(document.createTextNode('**'));

                    // Move all child nodes of <b> into the fragment
                    while (bTag.firstChild) {
                        fragment.appendChild(bTag.firstChild);
                    }

                    fragment.appendChild(document.createTextNode('**'));

                    // Replace <b> tag with fragment
                    bTag.parentNode.replaceChild(fragment, bTag);
                } catch (e) {
                    console.warn('[MarkdownFixer] Failed to unwrap <b> tag:', e);
                }
            });

            // Normalize paragraphs and merge adjacent text nodes
            p.normalize();

            // Strategy 2: Deal with cross-element bold tags like **<span>text</span>**
            this.fixCrossElementBold(p);
        }

        /**
         * Handling bold tags across elements * General strategy: scan all ** tag positions, pair in order and wrap * @param {HTMLElement} p paragraph element*/
        fixCrossElementBold(p) {
            let modified = true;
            let iterations = 0;
            const maxIterations = 50;

            while (modified && iterations < maxIterations) {
                modified = false;
                iterations++;

                // Collect all ** marked locations
                const markers = this.collectBoldMarkers(p);
                if (markers.length < 2) break;

                // Pair processing in order
                for (let i = 0; i < markers.length - 1; i += 2) {
                    const start = markers[i];
                    const end = markers[i + 1];

                    if (!start || !end) break;

                    // Check if it can be packaged
                    if (this.canWrapMarkers(start, end, p)) {
                        if (this.wrapBoldMarkers(start, end, p)) {
                            modified = true;
                            break;
                        }
                    }
                }
            }
        }

        /**
         * Collect the positions of all ** tags in the paragraph * @returns {Array<{node: Text, offset: number}>}         */
        collectBoldMarkers(p) {
            const markers = [];
            const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null, false);

            while (walker.nextNode()) {
                const node = walker.currentNode;
                if (this.shouldSkip(node)) continue;

                const text = node.textContent;
                let pos = 0;

                while ((pos = text.indexOf('**', pos)) !== -1) {
                    markers.push({ node, offset: pos });
                    pos += 2;
                }
            }

            return markers;
        }

        /**
         * Check if it is possible to wrap between two markers*/
        canWrapMarkers(start, end, container) {
            // The situation within the same node is handled by processTextNode
            if (start.node === end.node) {
                return false;
            }

            // Check if there are only inline elements between two tags
            try {
                const range = document.createRange();
                range.setStart(start.node, start.offset + 2);
                range.setEnd(end.node, end.offset);

                const fragment = range.cloneContents();
                const inlineTags = ['span', 'a', 'em', 'i', 'strong', 'b', 'code', 'mark', 'cite'];

                // Check if there are only inline elements in a fragment
                const walker = document.createTreeWalker(fragment, NodeFilter.SHOW_ELEMENT, null, false);
                while (walker.nextNode()) {
                    const tag = walker.currentNode.tagName?.toLowerCase();
                    if (!inlineTags.includes(tag)) {
                        return false;
                    }
                }

                return true;
            } catch (e) {
                return false;
            }
        }

        /**
         * Wraps content between two ** tags         */
        wrapBoldMarkers(start, end, container) {
            try {
                const startNode = start.node;
                const endNode = end.node;
                const startOffset = start.offset;
                const endOffset = end.offset;

                // Split start node: [previous text][**][following text]
                const startText = startNode.textContent;
                const beforeStart = startText.slice(0, startOffset);
                const afterStart = startText.slice(startOffset + 2);

                // Split end node: [previous text][**][following text]
                const endText = endNode.textContent;
                const beforeEnd = endText.slice(0, endOffset);
                const afterEnd = endText.slice(endOffset + 2);

                // Create a Range and select the content to be bold
                const range = document.createRange();

                // Update the start node content and set the range starting point
                if (afterStart) {
                    // The start node has content after **
                    startNode.textContent = beforeStart;
                    const afterStartNode = document.createTextNode(afterStart);
                    startNode.parentNode.insertBefore(afterStartNode, startNode.nextSibling);
                    range.setStartBefore(afterStartNode);
                } else {
                    // ** at the end of the start node
                    startNode.textContent = beforeStart;
                    range.setStartAfter(startNode);
                }

                // Update the end node content and set the range end point
                if (beforeEnd) {
                    // The end node has content before **
                    endNode.textContent = afterEnd;
                    const beforeEndNode = document.createTextNode(beforeEnd);
                    endNode.parentNode.insertBefore(beforeEndNode, endNode);
                    range.setEndAfter(beforeEndNode);
                } else {
                    // ** at the beginning of the end node
                    endNode.textContent = afterEnd;
                    range.setEndBefore(endNode);
                }

                // Extract content
                const contents = range.extractContents();

                // Expand the <b> tag in the extracted content (keep only its content)
                this.unwrapBoldTags(contents);

                // Create a <strong> element
                const strong = document.createElement('strong');
                strong.dataset.originalMarkdown = '**';
                strong.appendChild(contents);

                // Insert <strong>
                range.insertNode(strong);

                // Clean up empty nodes
                if (startNode.textContent === '') {
                    startNode.parentNode?.removeChild(startNode);
                }
                if (endNode.textContent === '') {
                    endNode.parentNode?.removeChild(endNode);
                }

                // Standardize
                container.normalize();

                return true;
            } catch (e) {
                console.warn('[MarkdownFixer] Failed to wrap bold markers:', e);
                return false;
            }
        }

        /**
         * Expand the <b> tag in the fragment, keeping only its child content*/
        unwrapBoldTags(fragment) {
            const boldTags = fragment.querySelectorAll('b');
            boldTags.forEach((b) => {
                const parent = b.parentNode;
                while (b.firstChild) {
                    parent.insertBefore(b.firstChild, b);
                }
                parent.removeChild(b);
            });
        }

        /**
         * Check whether two text nodes can be wrapped in bold * Only inline elements (span, a, em, i, code, etc.) are allowed*/
        canWrapBetween(startNode, endNode, container) {
            // Simple check: both nodes must be within the same parent container (either directly or nested via inline elements)
            // Get all nodes from startNode to endNode
            const startParent = startNode.parentNode;
            const endParent = endNode.parentNode;

            // If under the same parent node, check whether there are only inline elements in the middle
            if (startParent === endParent) {
                return this.hasOnlyInlinesBetween(startNode, endNode);
            }

            // Complications: When there are different parent nodes, you need to check whether they are all in the same row.
            // The processing is simplified here and only the case where the parent node is an inline element is processed.
            const inlineTags = ['span', 'a', 'em', 'i', 'strong', 'b', 'code', 'mark', 'cite'];
            const startParentTag = startParent.tagName?.toLowerCase();
            const endParentTag = endParent.tagName?.toLowerCase();

            if (inlineTags.includes(startParentTag) || inlineTags.includes(endParentTag)) {
                // Check if two parent nodes are adjacent or separated by only inline elements
                return this.areNodesClose(startNode, endNode, container);
            }

            return false;
        }

        /**
         * Check if there are only inline elements between two nodes under the same parent node         */
        hasOnlyInlinesBetween(startNode, endNode) {
            const inlineTags = ['span', 'a', 'em', 'i', 'strong', 'b', 'code', 'mark', 'cite', '#text'];
            let current = startNode.nextSibling;

            while (current && current !== endNode) {
                const tag = current.nodeName.toLowerCase();
                if (!inlineTags.includes(tag)) {
                    return false;
                }
                current = current.nextSibling;
            }

            return current === endNode;
        }

        /**
         * Checks if two nodes are "close enough" to be considered a pair         */
        areNodesClose(startNode, endNode, container) {
            // Use Range to check the content between two nodes
            try {
                const range = document.createRange();
                range.setStartAfter(startNode);
                range.setEndBefore(endNode);

                const fragment = range.cloneContents();
                const inlineTags = ['span', 'a', 'em', 'i', 'strong', 'b', 'code', 'mark', 'cite', '#text'];

                // Check if there are only inline elements in a fragment
                const walker = document.createTreeWalker(fragment, NodeFilter.SHOW_ELEMENT, null, false);
                while (walker.nextNode()) {
                    const tag = walker.currentNode.tagName?.toLowerCase();
                    if (!inlineTags.includes(tag)) {
                        return false;
                    }
                }

                return true;
            } catch (e) {
                return false;
            }
        }

        /**
         * Check if the element is within the protected area (code/pre/MathJax) * @param {HTMLElement} element The element to check * @returns {boolean}         */
        isInsideProtectedArea(element) {
            let parent = element.parentNode;
            while (parent && parent !== document.body) {
                const tag = parent.tagName?.toLowerCase();
                if (tag === 'code' || tag === 'pre' || parent.classList?.contains('MathJax')) {
                    return true;
                }
                parent = parent.parentNode;
            }
            return false;
        }

        /**
         * Determine whether the node should be skipped * Protect code/pre/MathJax and other areas * @param {Text} textNode         * @returns {boolean}
         */
        shouldSkip(textNode) {
            let parent = textNode.parentNode;
            while (parent && parent !== document.body) {
                const tag = parent.tagName?.toLowerCase();
                // Skip code/pre tags and MathJax areas
                if (tag === 'code' || tag === 'pre' || parent.classList?.contains('MathJax')) {
                    return true;
                }
                // Already a bold element, skip it
                if (tag === 'strong' || tag === 'b') {
                    return true;
                }
                parent = parent.parentNode;
            }
            return false;
        }

        /**
         * Process a single TextNode, split and wrap the bold part * @param {Text} textNode         */
        processTextNode(textNode) {
            const text = textNode.textContent;
            const regex = /\*\*(.+?)\*\*/g;

            if (!regex.test(text)) return;
            regex.lastIndex = 0; // Reset regular state

            const fragment = document.createDocumentFragment();
            let lastIndex = 0;
            let match;

            while ((match = regex.exec(text)) !== null) {
                // Add normal text before matching
                if (match.index > lastIndex) {
                    fragment.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
                }

                // Create bold elements
                const strong = document.createElement('strong');
                strong.textContent = match[1]; // Remove **
                strong.dataset.originalMarkdown = match[0]; // Preserve original format for export restoration
                fragment.appendChild(strong);

                lastIndex = regex.lastIndex;
            }

            // Add remaining text
            if (lastIndex < text.length) {
                fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
            }

            // Replace original node
            textNode.parentNode.replaceChild(fragment, textNode);
        }
    }

    // ==================== Watermark removal engine ====================
    /**
     * NanoBanana watermark removal engine     * Gemini NanoBanana Watermark Remover script based on journey-ad     * https://greasyfork.org/scripts/559574
     */
    class WatermarkRemover {
        // Watermark background image Base64 (48x48)
        static BG_48 =
            'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAIAAADYYG7QAAAGVElEQVR4nMVYvXIbNxD+FvKMWInXmd2dK7MTO7sj9QKWS7qy/Ab2o/gNmCp0JyZ9dHaldJcqTHfnSSF1R7kwlYmwKRYA93BHmkrseMcjgzgA++HbH2BBxhhmBiB/RYgo+hkGSFv/ZOY3b94w89u3b6HEL8JEYCYATCAi2JYiQ8xMDADGWsvMbfVagm6ZLxKGPXr0qN/vJ0mSpqn0RzuU//Wu9MoyPqxmtqmXJYwxxpiAQzBF4x8/fiyN4XDYoZLA5LfEhtg0+glMIGZY6wABMMbs4CaiR8brkYIDwGg00uuEMUTQ1MYqPBRRYZjZ+q42nxEsaYiV5VOapkmSSLvX62VZprUyM0DiQACIGLCAESIAEINAAAEOcQdD4a+2FJqmhDd/YEVkMpmEtrU2igCocNHW13swRBQYcl0enxbHpzEhKo0xSZJEgLIsC4Q5HJaJ2Qg7kKBjwMJyCDciBBcw7fjSO4tQapdi5vF43IZ+cnISdh9Y0At2RoZWFNtLsxr8N6CUTgCaHq3g+Pg4TVO1FACSaDLmgMhYC8sEQzCu3/mQjNEMSTvoDs4b+nXny5cvo4lBJpNJmKj9z81VrtNhikCgTsRRfAklmurxeKx9JZIsy548eeITKJgAQwzXJlhDTAwDgrXkxxCD2GfqgEPa4rnBOlApFUC/39fR1CmTyWQwGAQrR8TonMRNjjYpTmPSmUnC8ODgQHqSJDk7O9uNBkCv15tOp4eHh8SQgBICiCGu49YnSUJOiLGJcG2ydmdwnRcvXuwwlpYkSabTaZS1vyimc7R2Se16z58/f/jw4Z5LA8iy7NmzZ8J76CQ25F2UGsEAJjxo5194q0fn9unp6fHx8f5oRCQ1nJ+fbxtA3HAjAmCMCaGuAQWgh4eH0+k0y7LGvPiU3CVXV1fz+by+WQkCJYaImKzL6SEN6uMpjBVMg8FgOp3GfnNPQADqup79MLv59AlWn75E/vAlf20ibmWg0Pn06dPJZNLr9e6nfLu8//Ahv/gFAEdcWEsgZnYpR3uM9KRpOplMGmb6SlLX9Ww2q29WyjH8+SI+pD0GQJIkJycn/8J/I4mWjaQoijzPb25uJJsjmAwqprIsG4/HbVZ2L/1fpCiKoijKqgTRBlCWZcPhcDQafUVfuZfUdb1cLpfL5cePf9Lr16/3zLz/g9T1quNy+F2FiYjSNB0Oh8Ph8HtRtV6vi6JYLpdVVbmb8t3dnSAbjUbRNfmbSlmWeZ6XHytEUQafEo0xR0dHUdjvG2X3Sd/Fb0We56t6BX8l2mTq6BCVnqOjo7Ozs29hRGGlqqrOr40CIKqeiGg8Hn/xcri/rG/XeZ7/evnrjjGbC3V05YC/BSRJ8urVq36/3zX7Hjaq63o+n19fX/upUqe5VxFok7UBtQ+T6XQ6GAz2Vd6Ssizn8/nt7a3ay1ZAYbMN520XkKenpx0B2E2SLOo+FEWxWPwMgMnC3/adejZMYLLS42r7oH4LGodpsVgURdHQuIcURbFYLDYlVKg9sCk5wpWNiHym9pUAEQGG6EAqSxhilRQWi0VZVmrz23yI5cPV1dX5TwsmWGYrb2TW36OJGjdXhryKxEeHvjR2Fgzz+bu6XnVgaHEmXhytEK0W1aUADJPjAL6CtPZv5rsGSvUKtv7r8/zdj+v1uoOUpsxms7qunT6+g1/TvTQCxE6XR2kBqxjyZo6K66gsAXB1fZ3neQdJSvI8X61WpNaMWCFuKNrkGuGGmMm95fhpvPkn/f6lAgAuLy/LstyGpq7r9+8d4rAr443qaln/ehHt1siv3dvt2B/RDpJms5lGE62gEy9az0XGcQCK3DL4DTPr0pPZEjPAZVlusoCSoihWqzpCHy7ODRXhbUTJly9oDr4fKDaV9NZJUrszPOjsI0a/FzfwNt4eHH+BSyICqK7rqqo0u0VRrFYridyN87L3pBYf7qvq3wqc3DMldJmiK06pgi8uLqQjAAorRG+p+zLUxks+z7rOkOzlIUy8yrAcQFVV3a4/ywBPmJsVMcTM3l/h9xDlLga4I1PDGaD7UNBPuCKBleUfy2gd+DOrPWubGHJJyD+L+LCTjEXEgH//2uSxhu1/Xzocy+VSL+2cUhrqLVZ/jTYL0IMtQEklT3/iWCutzUljDDNXVSVHRFWW7SOtccHag6V/AF1/slVRyOkZAAAAAElFTkSuQmCC';

        // Watermark background image Base64 (96x96)
        static BG_96 =
            'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAAfrElEQVR4nJV9zXNc15Xf75zXIuBUjG45M7GyEahFTMhVMUEvhmQqGYJeRPTG1mokbUL5v5rsaM/CkjdDr4b2RqCnKga9iIHJwqCyMCgvbG/ibparBGjwzpnF+bjnvm7Q9isU2Hj93r3nno/f+bgfJOaZqg4EJfglSkSXMtLAKkRETKqqRMM4jmC1Z5hZVZEXEylUiYgAISKBf8sgiKoqDayqIkJEKBeRArh9++7BwcHn558/+8XRz//30cDDOI7WCxGBCYCIZL9EpKoKEKCqzFzpr09aCzZAb628DjAAggBin5UEBCPfuxcRiIpIG2+On8TuZ9Ot9eg+Pxt9+TkIIDBZL9lU/yLv7Czeeeedra2txWLxzv948KXtL9WxGWuS1HzRvlKAFDpKtm8yGMfRPmc7diVtRcA+8GEYGqMBEDEgIpcABKqkSiIMgYoIKQjCIACqojpmQ+v8IrUuRyVJ9pk2qY7Gpon0AIAAJoG+8Z/eaGQp9vb2UloCFRWI6igQJQWEmGbeCBGI7DMpjFpmBhPPBh/zbAATRCEKZSgn2UzEpGyM1iZCKEhBopzq54IiqGqaWw5VtXAkBl9V3dlUpG2iMD7Yncpcex7eIO/tfb3IDbu7u9kaFTv2Xpi1kMUAmJi5ERDWnZprJm/jomCohjJOlAsFATjJVcIwzFgZzNmKqIg29VNVIiW2RkLD1fGo2hoRQYhBAInAmBW/Z0SD9y9KCmJ9663dVB8o3n77bSJ7HUQ08EBEzMxGFyuxjyqErwLDt1FDpUzfBU6n2w6JYnRlrCCljpXMDFUEv9jZFhDoRAYo8jDwMBiVYcwAYI0Y7xuOAvW3KS0zM7NB5jAMwdPR/jSx77555ny+qGqytbV1/fr11Oscnph+a1PDqphErjnGqqp0eYfKlc1mIz4WdStxDWJms8+0IITdyeWoY2sXgHFalQBiEClctswOBETqPlEASXAdxzGG5L7JsA/A/q1bQDEkAoAbN27kDbN6/1FVHSFjNyS3LKLmW1nVbd9NHsRwxBCoYaKqmpyUREl65IYzKDmaVo1iO0aEccHeGUdXnIo4CB+cdpfmrfHA5eVlEXvzdNd3dxtF4V/39/cFKujIJSIaWMmdReqFjGO2ZpaCUGRXc1COvIIOhbNL3acCQDb2Es5YtIIBI3SUgZw7Ah1VBKpQmH0RlCAQ81noVd16UnKMpOBa93twRbvx9t5ivnC1MQ4Rwaxsd7eyu36wUQzkxDMxmd9Rl6uxyaU+du6/sEBERkMrUmSgY97DyGN7pwlc4UqUuq1q0Cgi6LlrHtY0yNQnv5qMZ/23iHexf/OmhXr5ajZycHC/oklqsT1BAYK1lxy/RtCUNphW0uDCZUdJP3UBCgAwmEYVoiEBmyBEauFJ0w4JnGdWSvCHJHK5TimY3BW5hUqNnoxpNkYiWuzM927sdWakjUfXd3cX83mMzBVcRaAGgo0wOA5YvGZdiMjo5sZEA4NLMK2SKAZpumZDViWMgBjgFoHXq0p7YpberAgA5iC0iMgF7r4fKX/nZDSmqvfu3attrne0f+tWCsmxdhhSlao/yp5SkZkpoj6dtN/rshANptFVfZgtsHAJSKYmREqkDNWxSYM5GjWvpIAoGIJIgkR1lPBrEQCqQiwzM91G+ACGYLHz+q39W5UlTkC5c/f2nWvXrjnQBLKk3WlkdqRQESIGKPwdjxp4Fw4XmaVYKKUQqKE+GEqw4COIIZHwYqkpqtpsLeJOs50ItFpgYoJJL1Dl74lEoobLChbqARiGYX9/XzHV3OzU/tza2rp7925VE44rlcJlTi2VqcplXWeQMfVTmg63Cak+UIIXVQXzbHAzjywnHhsQTtSkoapE3GJiu6Tpp/VYs1PjkcHBl+c7+/v7BKoaQ2SOCCDNb27fuX1t65qJmgYWBIIw0eDphRJM8lr426ROMABSQs3FwAB5EDMMM+ZZlXc+gprFQDnMm2salYFGdQEosU+2aFmuMdX+ybdM8kb3/YP788WihUONJiViTVgnbG9/6c7du0Q0ljCKIoJvFBY3VEU2USuQELdMkJhNhKZiGmlTY5CZTyZyImLGLlBNpRUikKmRB2/mHUM7Mj50iYWXcUMI6YmKBX47Ozs3b36jKg4oYgKFNUupWap3bt+Z7+xYDigiSiygcRyppNkM0lHM1ZICMjJUVCz4NtlbVcfZqgohHaEQwUgtlyoYJ9KKT6lKIpLp/LpbMV3wBKIm0OKZoaq/raOM/3qJgkQUEj44OLCRh4ynvjLU2f/c3tp68OBBakcx2FYkMDmJiNmIB3PULjT1j7ciQKnxXQ2UeBgYUHMzAEQvFSNYlYQwQFrEGVA1dE2IQERMAgMEYjCRDzPPKmX2+e0be/vfuBkKktgIoqaGwbMmmL29vTff3I1xewUqC0Cq5nOK6TFqrquqyqoOUi11hPnZsUV8FLHiQAxRRoG0asNExMNg+XdVv57TbQAWR4hLz6Dh0kJEVU0LB/BO6MJEObuakY2td3Hvfvfd7e1t6omMyAUAtBaOyxUm1hHfY5NbwBClC2Sg51qmYJANzx2JjtAxogZk7uspj3PNQx6DYCJmmmkEqESkKqZlKfaDeweL+VxrvFwGktwBoAnU4c4W88X9gwNS8TqBR+3+UGW4KQcR7GGyorcIhyKnETAzgxkDqZKKoZiqZNbUkm/K8K5wfRIUVAiotfcUiKpSqwB6Vqnq6PPVr3713r17zfLXL+rvR9ICdSC/ffvO7u51J52b+mdklLDNnNoRH/q6lUZoHmQjm2UmzUpGhElehIZ0fHE8F4XoQDOGFRXJ80e28iKrEmGQEYl/RMqzGZhFHC/mX955/72/s8jMR7+RR21U8bV9DA159913t7f/HdEAZVI2s4o40Avno14Gs9j9aY1CGth7nsjMEX+LYIQQKUcVqahAKkhyN0EhYajoUfMpLWpwf+/Ba7mDg4OD+c7CzCgUr5MwjCkGF9IqCl0pjTBfLL77ne8YiQ0uu8C6hdfVRWRMv24Wlo4F9Gg+Q0RliqMRMdjT1fWYfKxCmDcBj1kAWADmwAYmZfMCYFXC3x7cu7l/s3aSvxQgTutWr5umi4sPYWoAsHdj787f3CZS1bFiykAzCBGxjKo0jIFKqqPIZdR61GZZmBkggM39JdYyD9mmiLAqVDDhKFFXh88Xwr6iqoQWQVRWpg4CgOj169cP7h1URdCsKJKDVGOcexxMwoCJur3zzjtvvvlmEWpTZx3B/BplfBQSjVG0cC+RyzNEbSqGzPtIiSnQziom7AVgcJ+2mYoSaPAqTxbx3PGJVtS3Mtt8/vr7f/felWijUFFMHFpGiRWzC2Db9f7777/++rwW5y/FFEqho1uHKBMDnGhrHj39jE8ujqqqIMdsq4VZENfGU6UBQGS0e7XMXJ9J866/VTNphkB3dnYePny4tbVV360aMf1btUEzrX3f5+vb29sPH364mM9TZw1rndpWq3HK1wsAOQoeuijRO7Q2lUSQDlut7mPqbNZYp5KJyGZfqjVx5Htl1ghgnr8+//B7Hy4WiylrvK3yO3lAoLCyyENexdT54vXvffi9+Zd3krzWPCmjhoJUw+6cNVNVUlYlJcEwad7wNN8n8vpGIr/VSqg9AAf5Rk1KI8DbMkVsb29/+DC4c7U77741gK55WSIRNXY2ZbTocbH44IMPtra2mNnTV3fBha/FRyNYv0mp1+4ARAOriAXDSqIK5kEtrFQwD5k0O/sJsNS5xARtxYUCTPPXd95/7/2v/sc3oo/SNSHgxP5qk/QETy+d1sI4f4DQyiB5RwFguVz94B9+sFwumVkuPd2hCBpVRxXYDGiUotlm7pQ8MRAoiAY0F6SjqcXANjBVtaUtEQwrs8fvlgTGMwT48pc6Z5D8ev311x9++HA+n1OIpDGIHEpy6M6g6uJTa6x8BlKrqCO8WyffxrXVavXo0aPVapVZVap/zBrYSNtnJWmCV62fAZByA+nIGxiIUiBskYy7ZGtLCb5GoiS3KOoa3FkAJXGpHrrVEBUTPbcgsY83jF+K9dpspmz+13w+//Dhhzs7O4YGCYh1MqrhdLzV1i6VycUasvgaEcN80ybEjBUNHDBkDnxQ7bhjgsolI2+99dZ77723tbUVaw7Mhf8lFxUdydBR+/trPKJ4CsD5+fnHH398dnZm34dTK1ojwp57kJJHaomzFafYqoLD7Jqqyviv5iOTQV3oSMX02yxeV/S8fef2tx98GxvB7y+6NvJigkf9Y+Ytar+Hh4eHP3uao1ARtnRd1Tz1RschyGURREQDzVSViGeqHllVDVJV046CTVZAaBUr++e1115799139/b2/oIB/5nf+3dmlpFuxFfUMwW9ChyfHB8+fbparXzsANEACKACxxq7HD3JEk57nckKzRRrEOr0rk+o2qPsXPeyb/gvr5Ardnd3v/Pud82dV/q6QeJP8GjKkfyNeHddg9Y4st77arX64ccf/f73v4cID1CBxMIdtizMWSMI7xzYxMmBzFAasqShWdBd4uP2GoBr167dPzi4fefOnzvsyajSneczsAC8Wk7vuSjuqm7UoI3COPzZ039+eig2HUDwWg+8dgxEEkIWqDqDEJ6deDYQKcTr8LGMzCbsWwJBRKphVord3d3vfue788V8M3HNbVOSEXyJxyYMqhxZG2TXxeSP3g9ufHH1cvlPT56cnp5G+JmFSDe9EqmIGVchakDeyuds2seZyTyOl4AHkPOdnQcPvr1344ZFfH0E6ExxRhRV8BrN1CG194nR0qwW9BbDqdwpZjjVIwoaqvYRYKj0yeHy5UvYmuVSFOw6goeOnq/Nrr3WKo9j1ZqWyAhGAFuvbd+9e/f2ndvb29ubHA2Zs82eJpy6Mthr/KXmrjc/ENyZ3J+E6Y2hrsDEbfAnJ8efHD5dLpdMM1UFCW2EToB8RqPN0rj9ZyUo37y2de3u3Tt3bt/1GOcV+l+tqR+AM+iqd5uou/rQn8GgK9halcsTDn9/uVwdnxwf//JfVqsVD6gFE9iyX26RdHPtlkZYSgHAErSdxfyb3/zm7dt/s7W1vWlkV4/zFWpy1firt9qoTVfx6CpyOvPsX1aAcHJ8cnh4uFqtmFnkkpkrr+CxDDvuGu6kHu2++ebBwf3d67vxKLDuNeqw1z3OVfHeK4Zn6sCEUcG2WGYtpvuL4tA1oytNOGT/6lenJycnn356CkDEc4OEFwJ7+AdAFbu71/f29m7d2u9UpoYnVw3sFXrRkRufuupUfEFrjVwdBF3ZC2LsiKrAelSl3TvM/Ic//OHs7Ozk5P+enZ3lYigzMWxtbb99Y+/69et7e3tXmhKV1oMEb4XNvF2DpgBUjSX5EP62Mah5/U2hzSsYtNFsJ8C0Rnx8pUmMmkmKrlarFy/Onj9//tvf/na5XNKd/3rnwTsPGgUdCnh+0cF87SZ1ta2gaBR2JE/AuwsCE8ZfwQWahpT55JW2TNMQqQ6qNexfhKQ6Mf/0pz/lO7dbKFwmgaxbLVyaEFy7105lJhFyzyqvJKxHwGVSrNKdXXR8mejZ5FnP4LXeL2sl2jYDiqmaYE0Tvjnxe/fuzba3m02VMnCIND53I6qmUc1nSjQBWise6WiNYi39IZEh6JtyhLLmuHZV9TRnIvF6amqngGZPhgzkAiZE+wbJpIrPzy/48OnTJpM1BEAKk6b369gmH6+6GXpBU4doItA11KgtaNPojV2o1yK5GW8PfOtXgE+17q7jo6NnRAN/5Stf+ev/8Fdf//rXd3enm0omUeYr/Nhffl0BORS68oqoEuXVDS5s7ZWNnNoI4UrnFxfPT391dnZ2enp6cXER6yBdD8fd3es3b+6/9dZb8/l8I+VY49qfc00z1Y6u9ac3RxUdmmn/cG1yveUJg7Sgftw8Pz8/Pjk+PX3+4uw3sdRHPZImanXZTMG+duNrt27t3/jaXhJxZbmno6/knzUXWwvSYClSK25c4Yw6gIdepcSb4G/DY5PnCQDOzl4cPj08++zXICLL46XlsV6Trjuw/GJV1fmXF/fv379586bfs2nDnBhZj32ok0/mX5EuUoQejJgNmPJi3aP/ycG/ysSom0FC082Li4ufPzs6OTlZLpeAwFKuEcaNnA0lWxgdjQ0gYZBqrIwQArCzmO/v79+6ub9YLCpTYOFPDuwqkitY2AjDH13hl4IxtBbLKCZhgze6ITQl0HqmQoCen58/Ozo6Ojq6uDi3u5ZmCSmJTe359AQREc+GtqJFGSQQJfKikk2ejSrMvPPvv3z//v2b+zfTrVYoVcvjwoF0SlyVCx3FmxiU4fb6yHsG1cFr90wPN63li4vznx/9/Ojo6PKLL2SSmDIJKSuRwnbrkA9zKLPPZWrQ9gXaQit7wOrQO/Odb33rW9/4L9+oGjSpARGzqnS2UEOVdW5sMCKsffEnUKWZ/BXX6enzJz958vLlS1X1FQheWeS0GFtCZ3X3WIo5+KKY5stiupaI6opMz3GZANz4z1978ODBYrFoeUKfgmX9xW+/gkEbsXnCkbU7V3iM4v+K7qxWy388/Pizz37TrwwE9X3ABoheurcimRtXaJBnEiWf4GSQ1Wvd58XmGYQ23bt3r+1n2ui101w2lUr6Ofu+KDEpg1IkhH0jU/ZuigmPnh09fXp4fn6eKzU2XsoKUQjIdkBlyZVn4c/iVkxoxzrNXL9xOdb5eHvrjTfe+OCDDyp4b2SQm6F/bgtLu2pHA/5N0L0mgA0S6Rm0XC4f//jxixdnceNKBhGR2L567eaWYRoEoJ/0aK95Md+wRpQAHmw7kACggSG6WCwODg5u7u9vcM9XaRCF9+3jvaicYN15rcfWVzDIGz09ff74x48vLi4A9FseNzNLWZNB1KHqAIqDSMLq6mDK/pmOr6Q2ly+qqsMw/Le//e8H9w4azYRalNow9+AimUxaxCsVa9KR2/Kq0Pe4vcYz4MmTJ89+8YtCrU4MPKew2h0SU6QEk4yk850oWnmtk0EEjHmmi/VRS/q5CMaM8vr16++/957PeRBitdhVCzNcI7qAux+nZ4/UsQxTEXZQdH5+/tGPPn7x4oWq5GxwQQ+NhWXJoDjxhe2Ui6G0HBPWRCTSlpo7BCkTs+olgG4e0rkZGsfJaVLVxWLx8H8+XMznyEmFcCydEoW+ELKy8cqSGLCBy0hccxnYEqHly1UObxPuCMfydj91Bc2LDTSrs/CqI2EGYFMtmOx+S2VhSUZZ4u9QLQS2A1QEwM7O3BffrYWF6YIzBdkQ2uGK53WNWzViUl2ulo++/2i5XKLUQNOOTIQiYqbEakstxRb2JINIbXkU5wrGXGmPbAgZJdcVMOl3y0Ly/M3lWJ9VEkrTMJ84Qu0WW1MutfBV7dO3+ue7y5RTAf3d73//6PuPVqsl+c4aSiKnjdTRZgUvky3/t+zUj09TmjBFNcc5W31suyL8RCHKw3B8N81yufz7//X3v/vd79aGWWq36zqbVW2DHu0fs5ps7GktjdByufqHH/zgjy//qLEsNVdC2+4dKqXV2oCtb23jL1LPq+UZlUrPRAqDc7N0ZVY04SqtfpKJEuHi4vyjH320XC2nbGj+qTXXfdW7+ahBxsq9CMqT0cvl8tH3H33++YWI5BkYuTbQ9rvVrQGq+SFsIltTtYAmFwnDViSWJasEMCnn+o/c/7O+oc46U4UgVGno9GK1XD569Gi5XPYimVgdHGK1vFt4qCV8d0ii6JuwXK3MnAVj2TuWg9dRR49gYhE086BKNVMloE1Lw/fca9jWZJ10YAqocrrpZ2RYkQAUi7EZ2u78L1qtlo8ePfr88/PKlLoDeO3qgc9/ty4pC+SE8/PzR99/9PLly/SheS5FwWYQkc2419XubaRxpd1pH0O0fQwASGEnvqgqg9HtAnEzti0yOQoiUoIyUZyhkZdt0lwtlx9/9BEZpqjz28ZNayq5XpmncFXFLJxzH/3wRy9Xf6y8HmjI0AwA0WDrEicupfQ2ilzqeGknGZF6WFwpKkd0qdoJQxOZNlQKh1/QqY1wcpiGxoJGIrx4cfbkyZP1Nifkls/Ni657Hvv+8PDwsxcv1llsM+vWRJtij73y651edeUzTCozbh5RMAqUZ4PtpFcdY3NGxKDEqcLKUKaBZmzbHdqPeZA2tl8cPXt+ejrhjmqBmG5uVpsfy3XVoYBQHP/yl08PnyLO74PFYoCq2lqvcpnDFekPb/SKDw2qJJ1c/SQT1VFVBlsK3JxixIe2/WCC9iJQ6jCrEqL98QLsx9IN7tmZ/vHx4+VyOZGSa3QN+Vro539NnOZqtfrZz35GsRLOVDt3E0a/1K3QoC4di3NrbPd4t0esrSVXEEFE2OM7AdFA4ExG1NYMeZ1ogLRtjxZIqCorsfp+USJqG/YNgFiVxM4bEugXX3zx+PHjwh7TIMkAoxO8OlxXL2aG98OPP1q+XNnhlVHbU8VIZPu8eojlmalJ4qwL2z2vY/BAea7MyGz5w8DMEWUrQCSxtb1qR9TSNFfJUnDHuCCSu+3HtSCgk7wSPvvss2fPnrW/C+iU9xqUhsdsPvjw6WGNP3PxYI58EkOPl7a6su2P7i9XpWyHSlo7jgrf9MJ22EoXCnpQBLYzUbrWc9QM2DlDMqqVckQYHnl5A/aGuK89PDy06JGyJOQA07kYNbCpnRKtVsunh/88EA/E0QsZPtr+2BybBXuqo51t1vsZCtJtpKNvs40f5pkveGYCD75OkcrG4Xq5JKk75mEiCe9U1SBIPaPoQIqIbLnkxcXF4x//GBQ1HXRtBkpXvrTf//Tkie10HscxZ2JUDZvrTrHkVAviaqSS4p1koFouS/dlHNk2/ChBMJop+k876ETJjpKFxQm2J3qwmDsxi5RFkpUAQCqx9wgqlyFJefHrs+enzwGN0zO7ALlX0XYdnxx/+umnNEQXwyw5q6o0wE5wycsLOHYOCakhDhHleYl+PlnQ7D9gUX/G9rt2WpMMrla9LoHq3aoEXC6bAmWeDRqbEYnoyZMn5+clvHY3EcoySU0IAA4/+aSBURwYpKWGV0liP/CttNLTHF4vM7/UJQGVPd0A2zG/REqkdi6inT4QN4nIj5AzjTBtyvOk1eq4QhAdiAEWOy3DXBwx+dFhY+44U8Ly5erZs6OOhZG71KSMfFETjk9OVqs/QuPssHIsj/q2d/LN3d6bbXGiyBNINY7osfMa1N8gZtsCh/YT3AQrnNNpqE2iVV9SPnX/Uy1RZ0K/rlP+LkesF/WaOvNL7Jm69vhj7S2Xq6dPn5psiwV1dfjCL53NZgapWYGwr7rTZXoie4WX2jjXpzUOJwzAUyUZ9dJ0x2S1TpOI5L4FirMw86AuWPBZKl7G988vzn9+dGQG1ZG9hkLHx79cLv+/siprFKFaO86XEYhzPBKnS17aVMPxxVro9mQ0r+L+SkeCdBhERDU7GwbWmKrLYwZrpBCPDQlSE1fIE9nUkA84enbUIdHkCh6d/Mux1vSvBPf5mW2XUwQ1Odqr9LoqeK24Z+SVLbTxiHSFIiWMowBkx1dmKXNUyd0L1p4hgB/22icc4eDayKwr1ZGBL87PjwyJJl6rGNrxyfFqtWImUmYvALIhZh9JiOrY7acFkba9uDl7wxgMNEnZbFbgAbMQyI9pkIx789gYSz1aME7M5Afx+AL9DZYfR12lrDJCSe5svPKb4+NjoAt2Jn8eHh5WfcmcK1WDqK3+Sl02SiZHLayTRJlzAwrGpm85lMrYDFX4nP5ovPAT4jTP/kIjCAZAZZ6kqnRV2u6ID3CcKc4vly9fnL3oyon+Mgg4PT19+XIVMS6SNZE65MYJrsgdWqyqY0bYSR5EGWTxkZNqft1nt9rJs65B9kdh9rQqmNdEbtXOq21TXwN2ppe0oz4J4JNPPuk1p0XVx8fH6TRblWf0//7AQJB51o7RXkvNxnL8Y3XKG7V7ctOMI3IQ0ZhBHcAzRVffWX/Z74jmUXTrWFjY5xFtHMLWziFSwovffHZ+cR4ZmbMGhOVydfr/Ts1DEClIBaPIZZFfqFU4xzykzjggInZOq/HOUQk6qV4nUJLC4MlwygWAUB8ugOLlPO6CgGwxFSo9yEQyhcrW/bpw0iKOT46zn+AQXrx4kTcA+LKuiVeMRLQ5nYghM5LOqvNGEebYs5HJk8FysjMiRxHBCBKCHUQIAH7y+ERFs3UpR20nFjYbDIBnxH9+ArZKQtJ6evo8JZpx0Mnx/4Hk+fmceUGG4wz1gmHQlrGPqsLOktI4KiKQiJllHHWU/CFVHS8l0heL4DJA4RSy/VscZ5V2A51kSnLBGjUFro4jPgAS/jGqSxM3d3Z2dn5+UaeqV6vl2dlZfdi/KuR5Hk1NHimk6jqqXsOKpakvDg5O8ETq4cVKZEl21LglbDqa9O0ANCOl7vSdzWZZu0SEHhmJ+JKPPINXAIniKwXeNBPW0+e/qkHlr389FosuOs/o+Q3Zrv8WYRANFHBhg7RgbRgGK/INQwisnAOJQC6jqtkBtUUZXcmiqFLnsCYHu6U2orr52NTpZxFwpyP5n3mkVKuSEuHs12f1zumnz52zExQzhBRHfrMA0qYmteWkTbU7T7o9Foe4V12bqN5MR2Do4y772ghXVgiYRUfyVRCggWNWgDRiVq0g2tkp217+MtfsJ+ygDOn09LQG0L/77W+pLSrxBIIpAMGgnAReEgUgtovFqLLsUMNSfAkCQ3IFK1GS6px3LhtIj83iiHydXWVt8wHBzDijwqcE8j9eco+WI1ZLm6zM7RP2Whxfrzit34svzn/ykyfLPyzPz8+f/OTJ6uVLNLrF9qsbd2owXSWan6U73q47YXrioeqVEF4fBvBvwZvfB2giLLAAAAAASUVORK5CYII=';

        static ALPHA_THRESHOLD = 0.002;
        static MAX_ALPHA = 0.99;
        static LOGO_VALUE = 255;

        constructor() {
            this.alphaMaps = {};
            this.bgImages = {};
            this.processingQueue = new Set();
            this.enabled = false;
            this.stopObserver = null;
        }

        /**
         * Calculate Alpha Map*/
        calculateAlphaMap(imageData) {
            const { width, height, data } = imageData;
            const alphaMap = new Float32Array(width * height);
            for (let i = 0; i < alphaMap.length; i++) {
                const idx = i * 4;
                const r = data[idx];
                const g = data[idx + 1];
                const b = data[idx + 2];
                const maxChannel = Math.max(r, g, b);
                alphaMap[i] = maxChannel / 255;
            }
            return alphaMap;
        }

        /**
         * Watermark removal core algorithm*/
        removeWatermark(imageData, alphaMap, position) {
            const { x, y, width, height } = position;
            for (let row = 0; row < height; row++) {
                for (let col = 0; col < width; col++) {
                    const imgIdx = ((y + row) * imageData.width + (x + col)) * 4;
                    const alphaIdx = row * width + col;
                    let alpha = alphaMap[alphaIdx];
                    if (alpha < WatermarkRemover.ALPHA_THRESHOLD) continue;
                    alpha = Math.min(alpha, WatermarkRemover.MAX_ALPHA);
                    const oneMinusAlpha = 1 - alpha;
                    for (let c = 0; c < 3; c++) {
                        const watermarked = imageData.data[imgIdx + c];
                        const original = (watermarked - alpha * WatermarkRemover.LOGO_VALUE) / oneMinusAlpha;
                        imageData.data[imgIdx + c] = Math.max(0, Math.min(255, Math.round(original)));
                    }
                }
            }
        }

        /**
         * Detect watermark configuration*/
        detectWatermarkConfig(imageWidth, imageHeight) {
            if (imageWidth > 1024 && imageHeight > 1024) {
                return { logoSize: 96, marginRight: 64, marginBottom: 64 };
            }
            return { logoSize: 48, marginRight: 32, marginBottom: 32 };
        }

        /**
         * Calculate watermark position*/
        calculateWatermarkPosition(imageWidth, imageHeight, config) {
            const { logoSize, marginRight, marginBottom } = config;
            return {
                x: imageWidth - marginRight - logoSize,
                y: imageHeight - marginBottom - logoSize,
                width: logoSize,
                height: logoSize,
            };
        }

        /**
         * Load background image*/
        async loadBgImage(size) {
            if (this.bgImages[size]) return this.bgImages[size];
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => {
                    this.bgImages[size] = img;
                    resolve(img);
                };
                img.onerror = reject;
                img.src = size === 48 ? WatermarkRemover.BG_48 : WatermarkRemover.BG_96;
            });
        }

        /**
         * Get Alpha Map*/
        async getAlphaMap(size) {
            if (this.alphaMaps[size]) return this.alphaMaps[size];
            const bgImage = await this.loadBgImage(size);
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(bgImage, 0, 0);
            const imageData = ctx.getImageData(0, 0, size, size);
            const alphaMap = this.calculateAlphaMap(imageData);
            this.alphaMaps[size] = alphaMap;
            return alphaMap;
        }

        /**
         * Process images to remove watermarks*/
        async processImage(image) {
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(image, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const config = this.detectWatermarkConfig(canvas.width, canvas.height);
            const position = this.calculateWatermarkPosition(canvas.width, canvas.height, config);
            const alphaMap = await this.getAlphaMap(config.logoSize);
            this.removeWatermark(imageData, alphaMap, position);
            ctx.putImageData(imageData, 0, 0);
            return canvas;
        }

        /**
         * Replace with original size URL*/
        replaceWithNormalSize(src) {
            return src.replace(/=s\d+(?=[-?#]|$)/, '=s0');
        }

        /**
         * Load images         */
        loadImage(src) {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.crossOrigin = 'anonymous';
                img.onload = () => resolve(img);
                img.onerror = reject;
                img.src = src;
            });
        }

        /**
         * Canvas to Blob*/
        canvasToBlob(canvas, type = 'image/png') {
            return new Promise((resolve) => canvas.toBlob(resolve, type));
        }

        /**
         * Determine whether it is a valid Gemini generated image*/
        isValidGeminiImage(img) {
            return img.closest('generated-image,.generated-image-container') !== null;
        }

        /**
         * Find all Gemini generated images         */
        findGeminiImages() {
            return [...document.querySelectorAll('img[src*="googleusercontent.com"]')].filter(
                (img) => this.isValidGeminiImage(img) && img.dataset.watermarkProcessed !== 'true' && img.dataset.watermarkProcessed !== 'processing',
            );
        }

        /**
         * Get image blob through GM_xmlhttpRequest         */
        fetchBlob(url) {
            return new Promise((resolve, reject) => {
                GM_xmlhttpRequest({
                    method: 'GET',
                    url,
                    responseType: 'blob',
                    headers: {
                        Referer: 'https://gemini.google.com/',
                        Origin: 'https://gemini.google.com',
                    },
                    onload: (response) => resolve(response.response),
                    onerror: reject,
                });
            });
        }

        /**
         * Process individual image elements*/
        async processImageElement(imgElement) {
            if (this.processingQueue.has(imgElement)) return;
            this.processingQueue.add(imgElement);
            imgElement.dataset.watermarkProcessed = 'processing';
            const originalSrc = imgElement.src;

            try {
                imgElement.src = '';
                const normalSizeBlob = await this.fetchBlob(this.replaceWithNormalSize(originalSrc));
                const normalSizeBlobUrl = URL.createObjectURL(normalSizeBlob);
                const normalSizeImg = await this.loadImage(normalSizeBlobUrl);
                const processedCanvas = await this.processImage(normalSizeImg);
                const processedBlob = await this.canvasToBlob(processedCanvas);
                URL.revokeObjectURL(normalSizeBlobUrl);
                imgElement.src = URL.createObjectURL(processedBlob);
                imgElement.dataset.watermarkProcessed = 'true';
                console.log('[Gemini Helper] Watermark removed from image');
            } catch (error) {
                console.warn('[Gemini Helper] Failed to remove watermark:', error);
                imgElement.dataset.watermarkProcessed = 'failed';
                imgElement.src = originalSrc;
            } finally {
                this.processingQueue.delete(imgElement);
            }
        }

        /**
         * Process all images         */
        processAllImages() {
            const images = this.findGeminiImages();
            if (images.length === 0) return;
            console.log(`[Gemini Helper] Found ${images.length} images to process for watermark removal`);
            images.forEach((img) => this.processImageElement(img));
        }

        /**
         * Start watermark removal*/
        start() {
            if (this.enabled) return;
            this.enabled = true;
            console.log('[Gemini Helper] Watermark Remover started');

            // Process existing images
            this.processAllImages();

            // Monitor new pictures
            const debounce = (func, wait) => {
                let timeout;
                return (...args) => {
                    clearTimeout(timeout);
                    timeout = setTimeout(() => func(...args), wait);
                };
            };

            const observer = new MutationObserver(debounce(() => this.processAllImages(), 100));
            observer.observe(document.body, { childList: true, subtree: true });
            this.stopObserver = () => observer.disconnect();
        }

        /**
         * Stop watermark removal*/
        stop() {
            if (!this.enabled) return;
            this.enabled = false;
            if (this.stopObserver) {
                this.stopObserver();
                this.stopObserver = null;
            }
            console.log('[Gemini Helper] Watermark Remover stopped');
        }
    }

    // ==================== Scroll Lock Manager ====================
    /**
     * Scroll Lock Manager * Anti-autoscrolling by hijacking native scrolling API and MutationObserver fixes*/
    class ScrollLockManager {
        constructor(siteAdapter) {
            this.siteAdapter = siteAdapter;
            this.enabled = false;
            this.originalApis = null;
            this.observer = null;
            this.cleanupInterval = null;
            this.lastScrollTop = this.getCurrentScrollTop();
            this.listeningContainer = null;
        }

        getScrollContainer() {
            const container = this.siteAdapter?.getScrollContainer?.();
            if (container && container.isConnected) return container;
            return document.scrollingElement || document.documentElement || document.body;
        }

        getCurrentScrollTop() {
            const container = this.getScrollContainer();
            if (!container) return window.scrollY || 0;
            return container.scrollTop || 0;
        }

        isMainScrollElement(element) {
            const container = this.getScrollContainer();
            if (!container || !element) return false;
            if (element === container) return true;
            if (container === document.scrollingElement && (element === document.documentElement || element === document.body)) return true;
            return false;
        }

        shouldBypassLock(options, element) {
            if (options && typeof options === 'object' && options.__bypassLock) return true;
            if (element && element.__ghBypassLock) return true;
            return false;
        }

        refreshContainerListener() {
            if (!this.onScrollHandler) return;
            const container = this.getScrollContainer();
            if (this.listeningContainer === container) return;
            if (this.listeningContainer) {
                this.listeningContainer.removeEventListener('scroll', this.onScrollHandler);
            }
            if (container) {
                container.addEventListener('scroll', this.onScrollHandler, { passive: true });
            }
            this.listeningContainer = container;
            this.lastScrollTop = this.getCurrentScrollTop();
        }

        setEnabled(enabled) {
            if (this.enabled === enabled) return;
            this.enabled = enabled;

            if (enabled) {
                this.enable();
            } else {
                this.disable();
            }
        }

        enable() {
            console.log('Gemini Helper: Enabling Scroll Lock System');
            this.lastScrollTop = this.getCurrentScrollTop();
            this.hijackApis();
            this.startObserver();
            this.startScrollListener();
        }

        disable() {
            console.log('Gemini Helper: Disabling Scroll Lock System');
            this.restoreApis();
            this.stopObserver();
            this.stopScrollListener();
        }

        hijackApis() {
            if (this.originalApis) return; // Already hijacked

            // Save original API
            this.originalApis = {
                scrollIntoView: Element.prototype.scrollIntoView,
                scrollTo: window.scrollTo,
                scrollBy: window.scrollBy,
                elementScrollTo: Element.prototype.scrollTo,
                elementScrollBy: Element.prototype.scrollBy,
                elementScroll: Element.prototype.scroll,
                // Save property descriptor for restoration
                scrollTopDescriptor: Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop') || Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollTop'),
            };

            const self = this;

            // 1. Hijack Element.prototype.scrollIntoView
            Element.prototype.scrollIntoView = function (options) {
                // Check if a flag to bypass locking is included (even if it is a boolean or object)
                const shouldBypass = self.shouldBypassLock(options, this);

                if (self.enabled && self.shouldBlockScroll() && !shouldBypass) {
                    // console.log('Gemini Helper: Blocked scrollIntoView');
                    return;
                }
                // Remove custom attributes to prevent errors from being passed to the native API (although this usually is not the case)
                if (shouldBypass) {
                    // Clone options to avoid modifying the original object, or delete the key directly
                    // Native scrollIntoView ignores unknown properties
                }
                return self.originalApis.scrollIntoView.call(this, options);
            };

            // 2. Hijack window.scrollTo
            window.scrollTo = function (x, y) {
                // Sometimes y may be an options object
                let targetY = y;
                let options = null;
                if (typeof x === 'object' && x !== null) {
                    options = x;
                    targetY = x.top;
                }

                // Only intercept when scrolling down significantly (preventing the system from automatically scrolling to the bottom)
                // The threshold is set to 50px to avoid accidentally killing small adjustments.
                const isWindowScroll = self.isMainScrollElement(document.scrollingElement);
                if (self.enabled && self.shouldBlockScroll() && isWindowScroll && !self.shouldBypassLock(options, null) && typeof targetY === 'number' && targetY > window.scrollY + 50) {
                    // console.log('Gemini Helper: Blocked window.scrollTo (Auto-scroll attempt)');
                    return;
                }
                return self.originalApis.scrollTo.apply(this, arguments);
            };

            // 3. Hijack window.scrollBy
            if (this.originalApis.scrollBy) {
                window.scrollBy = function (x, y) {
                    let deltaY = y;
                    let options = null;
                    if (typeof x === 'object' && x !== null) {
                        options = x;
                        deltaY = x.top;
                    }
                    const isWindowScroll = self.isMainScrollElement(document.scrollingElement);
                    if (self.enabled && self.shouldBlockScroll() && isWindowScroll && !self.shouldBypassLock(options, null) && typeof deltaY === 'number' && deltaY > 50) {
                        return;
                    }
                    return self.originalApis.scrollBy.apply(this, arguments);
                };
            }

            // 4. Hijack Element.prototype.scrollTo / scroll
            if (this.originalApis.elementScrollTo) {
                Element.prototype.scrollTo = function (x, y) {
                    let targetY = y;
                    let options = null;
                    if (typeof x === 'object' && x !== null) {
                        options = x;
                        targetY = x.top;
                    }
                    if (
                        self.enabled &&
                        self.shouldBlockScroll() &&
                        self.isMainScrollElement(this) &&
                        !self.shouldBypassLock(options, this) &&
                        typeof targetY === 'number' &&
                        targetY > this.scrollTop + 50
                    ) {
                        return;
                    }
                    return self.originalApis.elementScrollTo.apply(this, arguments);
                };
            }

            if (this.originalApis.elementScroll) {
                Element.prototype.scroll = function (x, y) {
                    let targetY = y;
                    let options = null;
                    if (typeof x === 'object' && x !== null) {
                        options = x;
                        targetY = x.top;
                    }
                    if (
                        self.enabled &&
                        self.shouldBlockScroll() &&
                        self.isMainScrollElement(this) &&
                        !self.shouldBypassLock(options, this) &&
                        typeof targetY === 'number' &&
                        targetY > this.scrollTop + 50
                    ) {
                        return;
                    }
                    return self.originalApis.elementScroll.apply(this, arguments);
                };
            }

            // 5. Hijack Element.prototype.scrollBy
            if (this.originalApis.elementScrollBy) {
                Element.prototype.scrollBy = function (x, y) {
                    let deltaY = y;
                    let options = null;
                    if (typeof x === 'object' && x !== null) {
                        options = x;
                        deltaY = x.top;
                    }
                    if (self.enabled && self.shouldBlockScroll() && self.isMainScrollElement(this) && !self.shouldBypassLock(options, this) && typeof deltaY === 'number' && deltaY > 50) {
                        return;
                    }
                    return self.originalApis.elementScrollBy.apply(this, arguments);
                };
            }

            // 6. Hijack scrollTop setter (many frameworks scroll by setting scrollTop)
            if (this.originalApis.scrollTopDescriptor) {
                Object.defineProperty(Element.prototype, 'scrollTop', {
                    get: function () {
                        return self.originalApis.scrollTopDescriptor.get ? self.originalApis.scrollTopDescriptor.get.call(this) : this.files; // fallback (impossible normally)
                    },
                    set: function (value) {
                        if (self.enabled && self.shouldBlockScroll() && self.isMainScrollElement(this) && !self.shouldBypassLock(null, this) && value > this.scrollTop + 50) {
                            // console.log('Gemini Helper: Blocked scrollTop setter');
                            return;
                        }
                        if (self.originalApis.scrollTopDescriptor.set) {
                            self.originalApis.scrollTopDescriptor.set.call(this, value);
                        }
                    },
                    configurable: true,
                });
            }
        }

        restoreApis() {
            if (!this.originalApis) return;

            Element.prototype.scrollIntoView = this.originalApis.scrollIntoView;
            window.scrollTo = this.originalApis.scrollTo;
            if (this.originalApis.scrollBy) window.scrollBy = this.originalApis.scrollBy;
            if (this.originalApis.elementScrollTo) Element.prototype.scrollTo = this.originalApis.elementScrollTo;
            if (this.originalApis.elementScrollBy) Element.prototype.scrollBy = this.originalApis.elementScrollBy;
            if (this.originalApis.elementScroll) Element.prototype.scroll = this.originalApis.elementScroll;

            if (this.originalApis.scrollTopDescriptor) {
                Object.defineProperty(Element.prototype, 'scrollTop', this.originalApis.scrollTopDescriptor);
            }

            this.originalApis = null;
        }

        // Determine whether scrolling should be prevented
        // Core logic: Although the function is enabled, if the user has scrolled to the bottom, we should actually allow following (just like the terminal)
        // However, according to user needs, since it is called "preventing automatic scrolling", it is better to be more radical: as long as it is turned on, try to prevent large downward scrolling triggered by non-users.
        shouldBlockScroll() {
            // Only strong blocking if we're not at the bottom? Or keep blocking?
            // For the best experience: If the user is already at the bottom, new content should be allowed to stretch the page, but no "jumps" should occur.
            // The user's script logic is simple: enable it and block it. We stay consistent.
            return true;
        }

        startScrollListener() {
            // Record the user's last scroll position for automatic correction
            const onScroll = () => {
                // If the user is manually scrolling (or scrolling is not hijacked), update the position
                // It's hard to tell the difference here, but we mainly roll back the exception position via MutationObserver
                if (this.enabled) {
                    // We only consider this a "legitimate" location update if it is not intercepted
                    // It is difficult to intercept in the scroll event and can only be corrected afterwards.
                    // Here we only update lastScrollTop, the specific correction is in Observer
                    this.lastScrollTop = this.getCurrentScrollTop();
                }
            };
            this.onScrollHandlerOptions = { passive: true, capture: true };
            window.addEventListener('scroll', onScroll, this.onScrollHandlerOptions);
            this.onScrollHandler = onScroll;
            this.refreshContainerListener();
        }

        stopScrollListener() {
            if (this.onScrollHandler) {
                window.removeEventListener('scroll', this.onScrollHandler, this.onScrollHandlerOptions || { capture: true });
                if (this.listeningContainer) {
                    this.listeningContainer.removeEventListener('scroll', this.onScrollHandler);
                    this.listeningContainer = null;
                }
                this.onScrollHandler = null;
                this.onScrollHandlerOptions = null;
            }
        }

        startObserver() {
            // Monitor DOM changes and force rollback if unintentional scrolling transitions are found.
            this.observer = new MutationObserver((mutations) => {
                if (!this.enabled) return;

                let hasNewContent = false;
                const contentSelectors = this.siteAdapter.getChatContentSelectors();
                if (contentSelectors.length === 0) return;

                mutations.forEach((mutation) => {
                    if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                        // Check if there is a new message node
                        for (const node of mutation.addedNodes) {
                            if (node.nodeType === 1) {
                                // Element
                                // Use the selector provided by the adapter to determine
                                for (const sel of contentSelectors) {
                                    if ((node.matches && node.matches(sel)) || (node.querySelector && node.querySelector(sel))) {
                                        hasNewContent = true;
                                        break;
                                    }
                                }
                            }
                            if (hasNewContent) break;
                        }
                    }
                });

                if (hasNewContent) {
                    // If new content is inserted, immediately check whether the scroll position has changed unexpectedly.
                    // The logic here is: if the current position is much larger than the recorded lastScrollTop, automatic scrolling has occurred.
                    // We are forced to go back
                    const container = this.getScrollContainer();
                    if (!container) return;
                    const currentScroll = container.scrollTop;
                    // Threshold 100px
                    if (currentScroll > this.lastScrollTop + 100) {
                        // console.log('Gemini Helper: Detected unblocked auto-scroll, changing back.');
                        container.scrollTop = this.lastScrollTop;
                        // Our hijacking logic is to prevent "down" scrolling. If it is "up" rollback (current > last, so set to last is moving up), it is allowed.
                        // A little explanation: lastScrollTop is 1000 and current is 2000. Rolling back to 1000 is up, allowed.
                    }
                }
            });

            this.observer.observe(document.body, {
                childList: true,
                subtree: true,
            });

            // timer guarantee
            this.cleanupInterval = setInterval(() => {
                if (this.enabled) {
                    this.refreshContainerListener();
                    const container = this.getScrollContainer();
                    if (!container) return;
                    const current = container.scrollTop;
                    if (current > this.lastScrollTop + 200) {
                        // Big jump, rollback
                        container.scrollTop = this.lastScrollTop;
                    } else {
                        // Small changes, considered to be legal reading, update the baseline (to prevent the page from becoming longer and unable to scroll)
                        this.lastScrollTop = current;
                    }
                }
            }, 500);
        }

        stopObserver() {
            if (this.observer) {
                this.observer.disconnect();
                this.observer = null;
            }
            if (this.cleanupInterval) {
                clearInterval(this.cleanupInterval);
                this.cleanupInterval = null;
            }
        }
    }

    // ==================== Core management class ====================

    /**
     * Scroll Manager * Abstracts the differences in scroll containers for different sites*/
    class ScrollManager {
        constructor(siteAdapter) {
            this.siteAdapter = siteAdapter;
        }

        get container() {
            // Make sure you get the latest container instance
            return this.siteAdapter.getScrollContainer();
        }

        get scrollTop() {
            return this.container ? this.container.scrollTop : 0;
        }

        set scrollTop(val) {
            if (this.container) this.container.scrollTop = val;
        }

        get scrollHeight() {
            return this.container ? this.container.scrollHeight : 0;
        }

        get clientHeight() {
            return this.container ? this.container.clientHeight : 0;
        }

        scrollTo(options) {
            const container = this.container;
            if (container) {
                const shouldBypass = options && options.__bypassLock;
                if (shouldBypass) container.__ghBypassLock = true;
                try {
                    container.scrollTo(options);
                } catch (e) {
                    // Compatible with some old browsers that do not support the options object
                    if (options.top !== undefined) {
                        container.scrollTop = options.top;
                    }
                } finally {
                    if (shouldBypass) delete container.__ghBypassLock;
                }
            }
        }

        // Check if it is in the bottom area
        isAtBottom(threshold = 100) {
            const c = this.container;
            if (!c) return false;
            return c.scrollHeight - c.scrollTop - c.clientHeight <= threshold;
        }
    }

    /**
     * History loading manager * Responsible for loading all history records and scrolling to the real top*/
    class HistoryLoader {
        constructor(scrollManager, i18nFunc) {
            this.scrollManager = scrollManager;
            this.t = i18nFunc;
            this.isLoading = false;
            this.aborted = false;
            this.overlay = null;
            this.overlayTimeout = null;
        }

        /**
         * Core method: load the entire history and scroll to the top * Adopt a delayed display mask strategy: do not display the mask in the first 2 rounds (about 2.4 seconds)*/
        async loadAllAndScrollTop() {
            if (this.isLoading) {
                showToast(this.t('loadingHistory'));
                return;
            }

            const container = this.scrollManager.container;
            if (!container) {
                showToast(this.t('scrollContainerNotFound'));
                return;
            }

            this.isLoading = true;
            this.aborted = false;

            // Configuration parameters
            const WAIT_MS = 800; // Waiting time per round (reduced from 1200ms to 800ms)
            const MAX_NO_CHANGE_ROUNDS = 3; // N consecutive no-change judgments completed (reduced from 5 to 3)
            const MAX_TOTAL_ROUNDS = 50; // Timeout protection: up to 50 rounds (approximately 40 seconds)
            const OVERLAY_DELAY_MS = 1600; // Mask delay display time (about 2 rounds)

            const initialHeight = container.scrollHeight;
            let lastHeight = initialHeight;
            let noChangeCount = 0;
            let loopCount = 0;

            // Quick check: If you are already near the top, jump to the top first to see if there is more content
            container.scrollTop = 0;

            // Delay timer for display mask
            this.overlayTimeout = setTimeout(() => {
                if (this.isLoading && !this.aborted) {
                    this.showOverlay();
                }
            }, OVERLAY_DELAY_MS);

            const loadLoop = () => {
                if (this.aborted) {
                    this.finish(false);
                    return;
                }

                loopCount++;

                // Timeout protection: prevent infinite loops
                if (loopCount >= MAX_TOTAL_ROUNDS) {
                    console.warn('HistoryLoader: max rounds reached, force completing');
                    this.finish(true);
                    return;
                }

                // jump to top
                container.scrollTop = 0;
                // Trigger wheel event to activate lazy loading
                container.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, bubbles: true }));

                setTimeout(() => {
                    if (this.aborted) {
                        this.finish(false);
                        return;
                    }

                    const currentHeight = container.scrollHeight;

                    if (currentHeight > lastHeight) {
                        // The height increases, indicating that it is still loading.
                        lastHeight = currentHeight;
                        noChangeCount = 0;
                        this.updateOverlayText(`${this.t('loadingHistory')} (${Math.round(currentHeight / 1000)}k)`);
                        loadLoop();
                    } else {
                        noChangeCount++;
                        // There is no change in the first round and it is already at the top. It can be completed quickly (short dialogue optimization)
                        const isAtTop = container.scrollTop < 10;
                        const isFirstRoundNoChange = loopCount === 1 && currentHeight === initialHeight;

                        if (isFirstRoundNoChange && isAtTop) {
                            // Short conversation, complete directly without displaying the completion toast
                            this.finish(false, true); // silent = true
                        } else if (noChangeCount >= MAX_NO_CHANGE_ROUNDS) {
                            // Loading completed
                            this.finish(true);
                        } else {
                            // Continue to confirm
                            this.updateOverlayText(`${this.t('loadingHistory')} (${noChangeCount}/${MAX_NO_CHANGE_ROUNDS})`);
                            loadLoop();
                        }
                    }
                }, WAIT_MS);
            };

            // Start loading cycle
            loadLoop();
        }

        /**
         * Completed loading * @param {boolean} success - whether it was successful * @param {boolean} silent - whether it was silent (no toast displayed)*/
        finish(success, silent = false) {
            this.isLoading = false;
            this.aborted = false;

            // Clear mask delay timer
            if (this.overlayTimeout) {
                clearTimeout(this.overlayTimeout);
                this.overlayTimeout = null;
            }

            this.hideOverlay();

            if (success && !silent) {
                showToast(this.t('historyLoaded'));
            }
        }

        /**
         * Abort loading*/
        abort() {
            this.aborted = true;
        }

        /**
         * show loading mask         */
        showOverlay() {
            if (this.overlay) return;

            const overlay = document.createElement('div');
            overlay.id = 'gemini-helper-loading-overlay';

            // Create elements using DOM API, avoiding innerHTML
            const spinner = document.createElement('div');
            spinner.className = 'loading-spinner';
            spinner.textContent = '⏳';

            const text = document.createElement('div');
            text.className = 'loading-text';
            text.id = 'gemini-helper-loading-text';
            text.textContent = this.t('loadingHistory');

            const hint = document.createElement('div');
            hint.className = 'loading-hint';
            hint.textContent = this.t('loadingHint');

            const stopBtn = document.createElement('button');
            stopBtn.className = 'loading-stop-btn';
            stopBtn.id = 'gemini-helper-stop-btn';
            stopBtn.textContent = this.t('stopLoading');
            stopBtn.addEventListener('click', () => {
                this.abort();
            });

            overlay.appendChild(spinner);
            overlay.appendChild(text);
            overlay.appendChild(hint);
            overlay.appendChild(stopBtn);

            document.body.appendChild(overlay);
            this.overlay = overlay;
        }

        /**
         * Hide loading mask*/
        hideOverlay() {
            if (this.overlay) {
                this.overlay.remove();
                this.overlay = null;
            }
        }

        /**
         * Update mask text*/
        updateOverlayText(text) {
            if (this.overlay) {
                const textEl = this.overlay.querySelector('#gemini-helper-loading-text');
                if (textEl) textEl.textContent = text;
            }
        }
    }

    /**
     * Reading Progress Manager (Auto-Resume) * Responsible for automatically saving and restoring reading positions*/
    class ReadingProgressManager {
        constructor(settings, scrollManager, i18nFunc) {
            this.settings = settings; // Pass by reference, keep up to date
            this.scrollManager = scrollManager;
            this.t = i18nFunc;
            this.lastSaveTime = 0;
            this.isRecording = false; // The default is false, enabled by startRecording
        }

        startRecording() {
            if (this.isRecording) return;
            this.isRecording = true;

            this.scrollHandler = () => this.handleScroll();

            // Listen to the real scrolling container (each site is adapted through SiteAdapter)
            const container = this.scrollManager.container;
            if (container) {
                container.addEventListener('scroll', this.scrollHandler, { passive: true });
                this.listeningContainer = container; // Save references for removal
            }
            // At the same time, keep window monitoring as a backup (some sites may use window scrolling)
            window.addEventListener('scroll', this.scrollHandler, { capture: true, passive: true });
        }

        stopRecording() {
            if (!this.isRecording) return;
            this.isRecording = false;
            if (this.scrollHandler) {
                // Remove container listener
                if (this.listeningContainer) {
                    this.listeningContainer.removeEventListener('scroll', this.scrollHandler);
                    this.listeningContainer = null;
                }
                // Remove window listening
                window.removeEventListener('scroll', this.scrollHandler, { capture: true });
                this.scrollHandler = null;
            }
        }

        /**
         * Restart recording (used to rebind the scroll container when switching sessions)         */
        restartRecording() {
            this.stopRecording();
            this.startRecording();
        }

        handleScroll() {
            if (!this.settings || !this.settings.readingHistory || !this.settings.readingHistory.persistence) return;

            const now = Date.now();
            if (now - this.lastSaveTime > 1000) {
                this.saveProgress();
                this.lastSaveTime = now;
            }
        }

        getKey() {
            // Use the unified Session ID provided by siteAdapter to keep the Key simple and logically consistent with other functions
            const sessionId = this.scrollManager.siteAdapter.getSessionId();
            const siteId = this.scrollManager.siteAdapter.getSiteId();
            return `${siteId}:${sessionId}`;
        }

        saveProgress() {
            if (!this.isRecording) return;
            // New conversation pages do not record reading history
            if (this.scrollManager.siteAdapter.isNewConversation()) return;

            const scrollTop = this.scrollManager.scrollTop;
            if (scrollTop < 0) return;

            const key = this.getKey();

            // Get content-based anchor information (enhanced accuracy)
            let anchorInfo = {};
            try {
                if (this.scrollManager.siteAdapter.getVisibleAnchorElement) {
                    anchorInfo = this.scrollManager.siteAdapter.getVisibleAnchorElement();
                }
            } catch (err) {
                // console.error('Error getting visible anchor element:', err);
            }

            const data = {
                top: scrollTop,
                ts: Date.now(),
                ...(anchorInfo ? anchorInfo : {}),
            };

            const allData = GM_getValue('gemini_reading_progress', {});
            allData[key] = data;
            GM_setValue('gemini_reading_progress', allData);
        }

        /**
         * Restore reading progress (including intelligent backtracking logic) * @param {Function} showToastFunc - callback for displaying progress prompts * @returns {Promise<boolean>} Whether the recovery is successful*/
        async restoreProgress(showToastFunc) {
            if (!this.settings.readingHistory.autoRestore) return false;

            const key = this.getKey();
            const allData = GM_getValue('gemini_reading_progress', {});
            const data = allData[key];

            if (!data) return false;

            // scrollManager.container is a getter and automatically gets the latest container every time it is accessed.
            const scrollContainer = this.scrollManager.container;
            if (!scrollContainer) return false;

            // Intelligent backtracking recovery logic
            return new Promise((resolve) => {
                let historyLoadAttempts = 0;
                const maxHistoryLoadAttempts = 5;
                let lastScrollHeight = 0; // Used to check whether the history is loaded successfully

                const tryScroll = (attempts = 0) => {
                    if (attempts > 30) {
                        // Maximum number of attempts exceeded, using pixel position as final downgrade
                        if (data.top !== undefined && scrollContainer.scrollHeight >= data.top) {
                            this.scrollManager.scrollTo({ top: data.top, behavior: 'instant', __bypassLock: true });
                            this.restoredTop = data.top;
                            resolve(true);
                        } else {
                            resolve(false);
                        }
                        return;
                    }

                    // 1. Try precise content-based recovery
                    let contentRestored = false;
                    try {
                        if (data.type && this.scrollManager.siteAdapter.restoreScroll) {
                            contentRestored = this.scrollManager.siteAdapter.restoreScroll(data);
                        }
                    } catch (err) {
                        console.error('Error restoring content anchor:', err);
                    }

                    if (contentRestored) {
                        // Content restored successfully
                        this.restoredTop = scrollContainer.scrollTop;
                        resolve(true);
                        return;
                    }

                    // 2. Content recovery failed, you need to try to load more history
                    const currentScrollHeight = scrollContainer.scrollHeight;
                    const heightChanged = currentScrollHeight !== lastScrollHeight;
                    lastScrollHeight = currentScrollHeight;

                    // Determine whether it is necessary/can continue to load history
                    const hasContentAnchor = data.type && (data.textSignature || data.selector);
                    const needsMoreHistory = hasContentAnchor || (data.top !== undefined && currentScrollHeight < data.top);
                    const canLoadMore = historyLoadAttempts < maxHistoryLoadAttempts;

                    if (needsMoreHistory && canLoadMore) {
                        // Trigger history loading
                        if (showToastFunc) showToastFunc(`Loading conversation history (${historyLoadAttempts + 1}/${maxHistoryLoadAttempts})...`);

                        // Scroll to top triggers lazy loading
                        this.scrollManager.scrollTo({ top: 0, behavior: 'instant', __bypassLock: true });

                        historyLoadAttempts++;
                        // Wait for the page to load new content
                        setTimeout(() => tryScroll(attempts + 1), 2000);
                    } else if (data.top !== undefined && currentScrollHeight >= data.top) {
                        // No content anchor or lookback opportunities exhausted, but pixel position available
                        this.scrollManager.scrollTo({ top: data.top, behavior: 'instant', __bypassLock: true });
                        this.restoredTop = data.top;
                        resolve(true);
                    } else if (!canLoadMore && hasContentAnchor) {
                        // Backtracking opportunities exhausted but content anchor still available, try one last quick retry
                        setTimeout(() => tryScroll(attempts + 1), 500);
                    } else {
                        // Unable to recover
                        resolve(false);
                    }
                };

                tryScroll();
            });
        }

        // Clean up logic
        cleanup() {
            const lastRun = GM_getValue('gemini_progress_cleanup_last_run', 0);
            const now = Date.now();
            if (now - lastRun < 24 * 60 * 60 * 1000) return; // once a day

            const days = this.settings.readingHistory.cleanupDays || 7;
            if (days === -1) return;

            const expireTime = days * 24 * 60 * 60 * 1000;
            const allData = GM_getValue('gemini_reading_progress', {});
            let changed = false;

            Object.keys(allData).forEach((k) => {
                if (now - allData[k].ts > expireTime) {
                    delete allData[k];
                    changed = true;
                }
            });

            if (changed) GM_setValue('gemini_reading_progress', allData);
            GM_setValue('gemini_progress_cleanup_last_run', now);
        }
    }

    /**
     * Smart Session Anchor * Responsible for temporary jump anchors within the session*/
    /**
     * Smart Session Anchor * Responsible for temporary jump anchors within the session*/
    class AnchorManager {
        constructor(scrollManager, i18nFunc) {
            this.scrollManager = scrollManager;
            this.t = i18nFunc;
            // Dual position swap: similar to git switch -
            this.previousAnchor = null; // Previous position (before jump)
            this.currentAnchor = null; // Current anchor point (jump target)
            this.onAnchorChange = null; // UI update callback
        }

        // Set callback
        bindUI(callback) {
            this.onAnchorChange = callback;
        }

        // Get complete anchor point information for the current location
        _captureCurrentPosition() {
            let anchorInfo = {};
            try {
                if (this.scrollManager.siteAdapter.getVisibleAnchorElement) {
                    anchorInfo = this.scrollManager.siteAdapter.getVisibleAnchorElement();
                }
            } catch (err) { }

            return {
                top: this.scrollManager.scrollTop,
                ts: Date.now(),
                ...anchorInfo,
            };
        }

        // Record anchor point (called before jumping, save current position)
        setAnchor(top) {
            let anchorInfo = {};
            try {
                if (this.scrollManager.siteAdapter.getVisibleAnchorElement) {
                    anchorInfo = this.scrollManager.siteAdapter.getVisibleAnchorElement();
                }
            } catch (err) { }

            // Save current position as "Previous Anchor Point"
            this.previousAnchor = {
                top: top,
                ts: Date.now(),
                ...anchorInfo,
            };

            if (this.onAnchorChange) this.onAnchorChange(true);
        }

        // Jump to the anchor point (implementing position exchange at the same time, supporting jump back and forth)
        backToAnchor() {
            if (!this.previousAnchor) return false;

            const scrollContainer = this.scrollManager.container;
            if (!scrollContainer) return false;

            // 1. Save the current position first (you can jump back after jumping)
            const currentPos = this._captureCurrentPosition();

            // 2. Try to jump to previousAnchor
            let jumped = false;

            // 2.1 Try content-based accurate recovery
            try {
                if (this.previousAnchor.type && this.scrollManager.siteAdapter.restoreScroll) {
                    jumped = this.scrollManager.siteAdapter.restoreScroll(this.previousAnchor);
                }
            } catch (err) {
                console.error('Error restoring anchor:', err);
            }

            // 2.2 Downgrade: Pixel Position
            if (!jumped && this.previousAnchor.top !== undefined) {
                this.scrollManager.scrollTo({ top: this.previousAnchor.top, behavior: 'instant', __bypassLock: true });
                jumped = true;
            }

            if (jumped) {
                // 3. Swap positions: jump back and forth
                // The original previousAnchor becomes currentAnchor (backup)
                // The previous position becomes the new previousAnchor (jump back next time)
                this.currentAnchor = this.previousAnchor;
                this.previousAnchor = currentPos;
            }

            return jumped;
        }

        // Check if there is an anchor point
        hasAnchor() {
            return this.previousAnchor !== null;
        }

        // Reset anchor point (for session switching)
        reset() {
            this.previousAnchor = null;
            this.currentAnchor = null;
            if (this.onAnchorChange) this.onAnchorChange(false);
        }
    }

    /**
     * Universal session manager * Responsible for UI rendering, folder management and interaction of the session list * Phase 1: Skeleton version, only showing placeholder content*/
    class ConversationManager {
        constructor(config) {
            this.container = config.container;
            this.settings = config.settings;
            this.siteAdapter = config.siteAdapter;
            this.t = config.i18n || ((k) => k);
            this.isActive = false;
            this.data = null; // session data
            this.expandedFolderId = null; // Remember the currently expanded folder (accordion mode, only expand one)
            this.selectedIds = new Set(); // Bulk selected session IDs
            this.batchMode = false; // Batch mode switch
            this.searchQuery = ''; // Search keywords
            this.searchResult = null; // Search results { folderMatches, conversationMatches, totalCount }

            this.init();
        }

        init() {
            this.loadData();
            this.createUI();
            this.startSidebarObserver();
        }

        /**
         * Start sidebar real-time monitoring * Use DOMToolkit.each to listen for new session additions*/
        startSidebarObserver() {
            if (this.sidebarObserverStop) return; // Already listening

            // Get the configuration provided by the adapter
            const config = this.siteAdapter.getConversationObserverConfig();
            if (!config) return; // The site does not support sidebar monitoring

            // Save configuration for use by other methods
            this.observerConfig = config;

            // Delayed startup function (waiting for the sidebar DOM to load)
            const startObserver = (retryCount = 0) => {
                const maxRetries = 5; // Retry up to 5 times
                const retryDelay = 1000; // 1 second between retries

                // Determine the starting point of monitoring: always use the most accurate container so that the Observer can monitor changes inside the Shadow DOM
                const sidebarContainer = this.siteAdapter.getSidebarScrollContainer() || document;

                // For sites that require Shadow DOM penetration, check if the sidebar container is loaded
                // If a document is returned, it means that the specific container was not found and you may have to wait (unless it was originally a document)
                if (config.shadow && retryCount < maxRetries) {
                    const foundContainer = this.siteAdapter.getSidebarScrollContainer();
                    if (!foundContainer) {
                        // The sidebar has not loaded yet, please delay and try again.
                        setTimeout(() => startObserver(retryCount + 1), retryDelay);
                        return;
                    }
                }

                // Save the current slave container for subsequent survival detection (Zombie Check)
                this.observerContainer = sidebarContainer;

                // The sidebar has been loaded or the maximum number of retries has been reached. Start listening.
                this.sidebarObserverStop = DOMToolkit.each(
                    config.selector,
                    (el, isNew) => {
                        // Try to extract the ID, and try again if it fails (because new session properties may be generated with delay)
                        const tryAdd = (retries = 5) => {
                            const info = config.extractInfo(el);

                            if (info?.id) {
                                const existing = this.data.conversations[info.id];
                                // Only attempts to add to the data are made for newly discovered elements (if this is a completely new session)
                                if (isNew && !existing) {
                                    // Automatically add new sessions to the currently selected folder
                                    const folderId = this.data.lastUsedFolderId || 'inbox';
                                    this.data.conversations[info.id] = {
                                        id: info.id,
                                        siteId: this.siteAdapter.getSiteId(),
                                        cid: info.cid || null,
                                        title: info.title || 'New Conversation',
                                        url: info.url,
                                        folderId: folderId,
                                        pinned: info.isPinned || false, // Sync cloud pin status
                                        createdAt: Date.now(),
                                        updatedAt: Date.now(),
                                    };
                                    this.saveData();
                                    // Lightweight update count (avoids rebuilding entire UI losing expanded state)
                                    this.updateFolderCount(folderId);
                                } else if (existing) {
                                    // For existing sessions, synchronize pinned status changes
                                    if (info.isPinned && !existing.pinned) {
                                        // Pin on cloud -> pin on local
                                        existing.pinned = true;
                                        existing.updatedAt = Date.now();
                                        this.saveData();
                                        this.createUI();
                                    } else if (!info.isPinned && existing.pinned && this.settings?.conversations?.syncUnpin) {
                                        // The cloud pin is unpinned and syncUnpin is enabled -> the local pin is also unpinned
                                        existing.pinned = false;
                                        existing.updatedAt = Date.now();
                                        this.saveData();
                                        this.createUI();
                                    }
                                }

                                // Start title change listening on all sessions (old and new)
                                this.monitorConversationTitle(el, info.id);
                            } else if (retries > 0) {
                                setTimeout(() => tryAdd(retries - 1), 500);
                            }
                        };

                        tryAdd();
                    },
                    { parent: sidebarContainer, shadow: config.shadow },
                );
            };

            // Start the observer
            startObserver();

            // Added: Enable polling only for Shadow DOM sites (Observer may fail due to DOM reuse/replacement)
            // Observers for normal sites work fine without polling
            if (config.shadow) {
                this.pollNewConversations();
            }
        }

        /**
         * Check if the sidebar listener is still valid (Zombie Check)         * If the container is destroyed (Detached), restart the listener         */
        checkObserverStatus() {
            // No need to check if the listener is stopped
            if (!this.sidebarObserverStop) return;

            // If the container exists but has lost connection (isConnected === false), it becomes a zombie listener
            if (this.observerContainer && !this.observerContainer.isConnected) {
                console.log('Gemini Helper: Sidebar container detached. Restarting observer...');
                this.stopSidebarObserver();
                // Give a little delay to wait for the new container to be ready
                setTimeout(() => this.startSidebarObserver(), 500);
            }
        }

        /**
         * Polling to detect new sessions * as a complementary mechanism to MutationObserver*/
        pollNewConversations() {
            if (this.pollInterval) return; // Already polling

            this.pollInterval = setInterval(() => {
                if (!this.observerConfig) return;

                const config = this.observerConfig;
                const elements = DOMToolkit.query(config.selector, { all: true, shadow: config.shadow });

                elements.forEach((el) => {
                    const info = config.extractInfo(el);
                    if (info?.id && !this.data.conversations[info.id]) {
                        // Unrecorded session found
                        const folderId = this.data.lastUsedFolderId || 'inbox';
                        this.data.conversations[info.id] = {
                            id: info.id,
                            siteId: this.siteAdapter.getSiteId(),
                            cid: info.cid || null,
                            title: info.title || 'New Conversation',
                            url: info.url,
                            folderId: folderId,
                            createdAt: Date.now(),
                            updatedAt: Date.now(),
                        };
                        this.saveData();
                        this.updateFolderCount(folderId);
                        // Start title listening
                        this.monitorConversationTitle(el, info.id);
                    }
                });
            }, 3000);
        }

        /**
         * Stop polling*/
        stopPolling() {
            if (this.pollInterval) {
                clearInterval(this.pollInterval);
                this.pollInterval = null;
            }
        }

        /**
         * Listen for session title and pin status changes * Reduce the number of Observers using a shared watchMultiple * @param {HTMLElement} el session element * @param {string} id session ID*/
        monitorConversationTitle(el, id) {
            // Prevent repeated monitoring
            if (el.dataset.ghTitleObserver) return;
            el.dataset.ghTitleObserver = 'true';

            // Make sure the shared watcher is initialized
            if (!this.titleWatcher) {
                const container = this.siteAdapter.getSidebarScrollContainer() || document.body;
                this.titleWatcher = DOMToolkit.watchMultiple(container, { debounce: 500 });
            }

            // Listen to the entire session element (to detect title and pin state changes)
            this.titleWatcher.add(el, () => {
                // Re-extract information from the element on each callback to ensure IDs match
                const currentInfo = this.observerConfig?.extractInfo?.(el);
                const currentId = currentInfo?.id;

                if (!currentId || currentId !== id) {
                    // If the ID does not match, skip it (to prevent incorrect updates when the element is reused)
                    return;
                }

                const stored = this.data.conversations[currentId];
                if (!stored) return;

                let needsSave = false;
                let needsUIRefresh = false;

                // Detect title changes
                const currentTitle = currentInfo?.title;
                if (currentTitle && stored.title !== currentTitle) {
                    console.log(`[Gemini Helper] Title changed for ${currentId}: "${stored.title}" -> "${currentTitle}". Updating local copy.`);
                    stored.title = currentTitle;
                    stored.updatedAt = Date.now();
                    needsSave = true;
                    needsUIRefresh = true;
                }

                // Detect pin status changes
                const currentPinned = currentInfo?.isPinned || false;
                if (currentPinned && !stored.pinned) {
                    // Pin on cloud -> pin on local
                    console.log(`[Gemini Helper] Pinned status changed for ${currentId}: unpinned -> pinned. Updating local copy.`);
                    stored.pinned = true;
                    stored.updatedAt = Date.now();
                    needsSave = true;
                    needsUIRefresh = true;
                } else if (!currentPinned && stored.pinned && this.settings?.conversations?.syncUnpin) {
                    // The cloud pin is unpinned and syncUnpin is enabled -> the local pin is also unpinned
                    console.log(`[Gemini Helper] Pinned status changed for ${currentId}: pinned -> unpinned. Updating local copy (syncUnpin enabled).`);
                    stored.pinned = false;
                    stored.updatedAt = Date.now();
                    needsSave = true;
                    needsUIRefresh = true;
                }

                if (needsSave) {
                    this.saveData();
                }
                if (needsUIRefresh) {
                    this.createUI();
                }
            });
        }

        /**
         * Stop sidebar listening*/
        stopSidebarObserver() {
            if (this.sidebarObserverStop) {
                this.sidebarObserverStop();
                this.sidebarObserverStop = null;
            }
            // Clean up container references
            this.observerContainer = null;

            // Clean up shared title listeners
            if (this.titleWatcher) {
                this.titleWatcher.stop();
                this.titleWatcher = null;
            }
            // Cleanup polling
            this.stopPolling();
        }

        /**
         * Lightweight update of folder count (without rebuilding UI) * Also refreshes session list of expanded folders*/
        updateFolderCount(folderId) {
            const folderItem = this.container?.querySelector(`.conversations-folder-item[data-folder-id="${folderId}"]`);
            if (folderItem) {
                // Get the current CID (valid only for Gemini Business)
                const currentCid = this.siteAdapter.getCurrentCid ? this.siteAdapter.getCurrentCid() : null;
                const count = Object.values(this.data.conversations).filter((c) => c.folderId === folderId && this.matchesCid(c, currentCid)).length;
                const countSpan = folderItem.querySelector('.conversations-folder-count');
                if (countSpan) countSpan.textContent = `(${count})`;

                // If the folder is expanded, also refresh the session list
                if (folderItem.classList.contains('expanded')) {
                    const conversationList = this.container?.querySelector(`.conversations-list[data-folder-id="${folderId}"]`);
                    if (conversationList) {
                        this.renderConversationList(folderId, conversationList);
                    }
                }
            }
        }

        /**
         * Called when a session Tab is activated         */
        activate() {
            this.isActive = true;
            this.syncConversations(null, true); // Silently sync once when switching in
            this.createUI();
        }

        /**
         * Called when the session Tab is deactivated*/
        deactivate() {
            this.isActive = false;
        }

        /**
         * Get the global storage key * Note: Folders and labels are shared globally, and sessions use the cid field to distinguish different teams*/
        getStorageKey() {
            return SETTING_KEYS.CONVERSATIONS;
        }

        /**
         * Load session data         */
        loadData() {
            const key = this.getStorageKey();
            const saved = GM_getValue(key, null);
            if (saved) {
                this.data = { ...DEFAULT_CONVERSATION_DATA, ...saved };
            } else {
                this.data = JSON.parse(JSON.stringify(DEFAULT_CONVERSATION_DATA));
            }
        }

        /**
         * Save session data*/
        saveData() {
            const key = this.getStorageKey();
            GM_setValue(key, this.data);
        }

        /**
         * Move folder up * @param {string} folderId folder ID*/
        moveFolderUp(folderId) {
            const index = this.data.folders.findIndex((f) => f.id === folderId);
            // index 0 is the inbox (fixed), index 1 is the first movable
            if (index <= 1) return;
            // Swap position with previous one
            [this.data.folders[index - 1], this.data.folders[index]] = [this.data.folders[index], this.data.folders[index - 1]];
            this.saveData();
            this.createUI();
        }

        /**
         * Move folder down * @param {string} folderId folder ID*/
        moveFolderDown(folderId) {
            const index = this.data.folders.findIndex((f) => f.id === folderId);
            if (index <= 0 || index >= this.data.folders.length - 1) return;
            // Swap place with next
            [this.data.folders[index], this.data.folders[index + 1]] = [this.data.folders[index + 1], this.data.folders[index]];
            this.saveData();
            this.createUI();
        }

        /**
         * Create folder * @param {string} name Folder name * @param {string} icon icon emoji * @returns {object} newly created folder*/
        createFolder(name, icon = '📁') {
            const folder = {
                id: 'folder_' + Date.now(),
                name: `${icon} ${name}`,
                icon: icon,
                isDefault: false,
            };
            this.data.folders.push(folder);
            this.saveData();
            return folder;
        }

        /**
         * Rename folder * @param {string} folderId folder ID * @param {string} newName new name * @param {string} newIcon new icon*/
        renameFolder(folderId, newName, newIcon = null) {
            const folder = this.data.folders.find((f) => f.id === folderId);
            if (folder && !folder.isDefault) {
                folder.name = newIcon ? `${newIcon} ${newName}` : newName;
                if (newIcon) folder.icon = newIcon;
                this.saveData();
                return true;
            }
            return false;
        }

        /**
         * Delete folder * @param {string} folderId folder ID * @returns {boolean} Whether the deletion is successful*/
        deleteFolder(folderId) {
            const folder = this.data.folders.find((f) => f.id === folderId);
            if (!folder || folder.isDefault) {
                showToast(this.t('conversationsCannotDeleteDefault') || 'Cannot delete default folder');
                return false;
            }
            // Move conversations in a folder to your inbox
            Object.values(this.data.conversations).forEach((conv) => {
                if (conv.folderId === folderId) {
                    conv.folderId = 'inbox';
                }
            });
            this.data.folders = this.data.folders.filter((f) => f.id !== folderId);
            this.saveData();
            return true;
        }

        /**
         * Synchronize sessions from the sidebar (incremental) * @param {string} targetFolderId Optional, specify the target folder * @param {boolean} silent Whether to synchronize silently (not display Toast) * @param {boolean} checkForDeletions Whether to check and delete expired sessions (enabled only for full synchronization)*/
        syncConversations(targetFolderId = null, silent = false, checkForDeletions = false) {
            const sidebarItems = this.siteAdapter.getConversationList();

            if (!sidebarItems || sidebarItems.length === 0) {
                if (!silent) showToast(this.t('conversationsSyncEmpty') || 'No conversations found');
                return;
            }

            // Get the current CID (valid only for Gemini Business)
            const currentCid = sidebarItems[0]?.cid || null;

            // Check if there are saved sessions (first synchronization judgment)
            // Note: It is necessary to filter by the current CID to avoid data from other teams interfering with the judgment.
            const existingConvCount = Object.values(this.data.conversations).filter((c) => this.matchesCid(c, currentCid)).length;
            const isFirstSync = existingConvCount === 0;

            // First synchronization and no target folder specified: a pop-up window allows the user to choose
            if (isFirstSync && !targetFolderId) {
                if (!silent) {
                    this.showFolderSelectDialog((selectedFolderId) => {
                        this.syncConversations(selectedFolderId, false);
                    });
                }
                return;
            }

            let newCount = 0;
            let updatedCount = 0;
            const now = Date.now();
            const folderId = targetFolderId || this.data.lastUsedFolderId || 'inbox';

            sidebarItems.forEach((item) => {
                // Key is always sessionId (cid and siteId are stored in object properties)
                const storageKey = item.id;

                const existing = this.data.conversations[storageKey];
                if (existing) {
                    // Update the title of an existing session (may be modified by the user)
                    if (existing.title !== item.title) {
                        existing.title = item.title;
                        existing.updatedAt = now;
                        updatedCount++;
                    }
                    // Sync cloud pin status
                    if (item.isPinned && !existing.pinned) {
                        // Pin on cloud -> pin on local
                        existing.pinned = true;
                        existing.updatedAt = now;
                        updatedCount++;
                    } else if (!item.isPinned && existing.pinned && this.settings?.conversations?.syncUnpin) {
                        // The cloud is not pinned and syncUnpin is turned on -> unpin locally
                        existing.pinned = false;
                        existing.updatedAt = now;
                        updatedCount++;
                    }
                    // Make sure siteId and cid are up to date
                    if (!existing.siteId) existing.siteId = this.siteAdapter.getSiteId();
                    if (item.cid && !existing.cid) existing.cid = item.cid;
                } else {
                    // New session: added to specified folder
                    this.data.conversations[storageKey] = {
                        id: item.id,
                        siteId: this.siteAdapter.getSiteId(), // Record the site it belongs to
                        cid: item.cid || null, // Record the team you belong to (Gemini Business)
                        title: item.title,
                        url: item.url,
                        folderId: folderId,
                        pinned: item.isPinned || false, // Sync cloud pin status
                        createdAt: now,
                        updatedAt: now,
                    };
                    newCount++;
                }
            });

            // Remember user selections
            if (targetFolderId) {
                this.data.lastUsedFolderId = targetFolderId;
            }

            // Save and refresh only if changes are made
            if (newCount > 0 || updatedCount > 0) {
                this.saveData();
                this.createUI();
            }

            // Check deleted sessions (only sessions under current site+CID)
            if (checkForDeletions) {
                // A collection of remote session IDs
                const remoteIds = new Set(sidebarItems.map((item) => item.id));

                // Session ID of local current site + CID (filtered by object properties)
                const localIdsForCurrentContext = Object.entries(this.data.conversations)
                    .filter(([, conv]) => this.matchesCid(conv, currentCid))
                    .map(([key]) => key);

                // Find out what is available locally but not remotely (within the current site + CID range)
                const missingIds = localIdsForCurrentContext.filter((id) => !remoteIds.has(id));

                if (missingIds.length > 0) {
                    const msg = (this.t('conversationsSyncDeleteMsg') || '{count} conversation(s) have been deleted from cloud. Remove local records?').replace('{count}', missingIds.length);
                    this.showConfirmDialog(this.t('conversationsSyncDeleteTitle') || 'Sync Deletion', msg, () => {
                        missingIds.forEach((id) => delete this.data.conversations[id]);
                        this.saveData();
                        this.createUI();
                        showToast(`${this.t('conversationsDeleted') || 'Removed'} ${missingIds.length}`);
                    });
                }
            }

            if (!silent) {
                if (newCount > 0 || updatedCount > 0) {
                    showToast(`${this.t('conversationsSynced') || 'Synced'}：+${newCount} ↻${updatedCount}`);
                } else {
                    showToast(this.t('conversationsSyncNoChange') || 'No new conversations');
                }
            }
        }

        /**
         * Check if the session belongs to the current site and team * @param {Object} conv session object * @param {string|null} currentCid Current team ID (Gemini Business) * @returns {boolean}         */
        matchesCid(conv, currentCid) {
            // 1. First check site matching
            const currentSiteId = this.siteAdapter.getSiteId();
            // If the session has a siteId and does not match the current site, exclude
            if (conv.siteId && conv.siteId !== currentSiteId) {
                return false;
            }

            // 2. Check CID match
            // If there is currently no CID (non-Gemini Business or no team), displays sessions and old data without CID
            if (!currentCid) return !conv.cid;
            // If the session has no cid (old data), show it
            if (!conv.cid) return true;
            // Otherwise strictly match CID
            return conv.cid === currentCid;
        }

        /**
         * Show folder selection dialog*/
        showFolderSelectDialog(onSelect) {
            const overlay = createElement('div', { className: 'conversations-dialog-overlay' });

            const dialog = createElement('div', { className: 'conversations-dialog' });
            dialog.appendChild(createElement('div', { className: 'conversations-dialog-title' }, this.t('conversationsSelectFolder') || 'Select sync folder'));

            // folder list
            const list = createElement('div', { className: 'conversations-folder-select-list' });
            this.data.folders.forEach((folder) => {
                const item = createElement(
                    'div',
                    {
                        className: 'conversations-folder-select-item',
                        'data-folder-id': folder.id,
                    },
                    `${folder.icon} ${folder.name}`,
                );
                item.addEventListener('click', () => {
                    overlay.remove();
                    onSelect(folder.id);
                });
                list.appendChild(item);
            });
            dialog.appendChild(list);

            // Cancel button
            const btns = createElement('div', { className: 'conversations-dialog-buttons' });
            const cancelBtn = createElement('button', { className: 'conversations-dialog-btn cancel' }, this.t('cancel') || 'Cancel');
            cancelBtn.addEventListener('click', () => overlay.remove());
            btns.appendChild(cancelBtn);
            dialog.appendChild(btns);

            overlay.appendChild(dialog);
            document.body.appendChild(overlay);
        }

        /**
         * Show confirmation dialog*/
        showConfirmDialog(title, message, onConfirm) {
            const overlay = createElement('div', { className: 'conversations-dialog-overlay' });

            const dialog = createElement('div', { className: 'conversations-dialog' });
            dialog.appendChild(createElement('div', { className: 'conversations-dialog-title' }, title));

            const msgDiv = createElement('div', { className: 'conversations-dialog-message' }, message);
            dialog.appendChild(msgDiv);

            // button
            const btns = createElement('div', { className: 'conversations-dialog-buttons' });

            const cancelBtn = createElement('button', { className: 'conversations-dialog-btn cancel' }, this.t('cancel') || 'Cancel');
            cancelBtn.addEventListener('click', () => overlay.remove());
            btns.appendChild(cancelBtn);

            const confirmBtn = createElement('button', { className: 'conversations-dialog-btn confirm' }, this.t('confirm') || 'Confirm');
            confirmBtn.addEventListener('click', () => {
                overlay.remove();
                onConfirm();
            });
            btns.appendChild(confirmBtn);

            dialog.appendChild(btns);
            overlay.appendChild(dialog);
            document.body.appendChild(overlay);
        }

        /**
         * Create session panel UI*/
        createUI() {
            const container = this.container;
            clearElement(container);

            // Injection style fixes
            const fixStyle = createElement('style');
            fixStyle.textContent = `
                .conversations-folder-item.expanded {
                    border-bottom-left-radius: 0 !important;
                    border-bottom-right-radius: 0 !important;
                    border-bottom: none !important;
                }
                .conversations-list {
                    width: 100% !important;
                    box-sizing: border-box !important;
                    margin: 0 !important;
                    border-top-left-radius: 0 !important;
                    border-top-right-radius: 0 !important;
                    border-top: none !important;
                }

                /* Unify toolbar button style (Ghost Button - imitation outline Tab) */
                .conversations-toolbar-btn {
                    background: transparent !important;
                    border: 1px solid transparent !important;
                    box-shadow: none !important;
                    color: var(--gh-text-secondary, #6b7280) !important;
                    border-radius: 6px !important;
                    transition: all 0.2s ease !important;
                    min-width: 28px !important; /* More compact size */
                    height: 28px !important;
                    margin: 0 !important; /* Remove extra spacing */
                    padding: 0 !important;
                }
                .conversations-toolbar-btn:hover {
                    background: rgba(127, 127, 127, 0.15) !important; /* Universal translucent background, suitable for dark and light colors */
                    color: var(--gh-text, #374151) !important;
                }
                .conversations-toolbar-btn.active {
                    background: var(--gh-primary, #3b82f6) !important;
                    color: white !important;
                    border-color: var(--gh-primary, #3b82f6) !important;
                }
                /* Fix SVG colors */
                .conversations-toolbar-btn svg {
                    fill: currentColor !important;
                    width: 16px !important; /* Slightly make the icon smaller to fit the compact button */
                    height: 16px !important;
                }
            `;
            container.appendChild(fixStyle);

            const content = createElement('div', { className: 'conversations-content' });

            // Toolbar
            const toolbar = createElement('div', { className: 'conversations-toolbar' });

            // 1. Sync target selection (left)
            const folderSelect = createElement('select', {
                className: 'conversations-folder-select',
                id: 'conversations-folder-select',
                title: this.t('conversationsSelectFolder') || 'Select folder',
            });
            this.data.folders.forEach((folder) => {
                // Truncate overly long folder names to prevent drop-down menus from overflowing
                const truncatedName = folder.name.length > 20 ? folder.name.slice(0, 20) + '...' : folder.name;
                const option = createElement('option', { value: folder.id, title: folder.name }, truncatedName);
                if (folder.id === (this.data.lastUsedFolderId || 'inbox')) {
                    option.selected = true;
                }
                folderSelect.appendChild(option);
            });
            folderSelect.addEventListener('change', () => {
                this.data.lastUsedFolderId = folderSelect.value;
                this.saveData();
            });
            toolbar.appendChild(folderSelect);

            // Define local helpers to create SVG
            const createSVG = (pathData) => {
                const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                svg.setAttribute('viewBox', '0 0 24 24');
                svg.setAttribute('fill', 'currentColor');
                svg.setAttribute('width', '18');
                svg.setAttribute('height', '18');
                const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                path.setAttribute('d', pathData);
                svg.appendChild(path);
                return svg;
            };

            const SYNC_PATH =
                'M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z';
            const HOURGLASS_PATH = 'M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zm-4-5l-4-4V4h8v3.5l-4 4z';
            const CHECK_BOX_PATH = 'M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z';
            const LOCATE_PATH =
                'M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0 0 13 3.06V1h-2v2.06A8.994 8.994 0 0 0 3.06 11H1v2h2.06A8.994 8.994 0 0 0 11 20.94V23h2v-2.06A8.994 8.994 0 0 0 20.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z';
            const ADD_FOLDER_PATH = 'M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-1 8h-3v3h-2v-3h-3v-2h3V9h2v3h3v2z';

            // 2. Sync button
            const syncBtn = createElement('button', {
                className: 'conversations-toolbar-btn sync',
                id: 'conversations-sync-btn',
                title: this.t('conversationsSync'),
                style: 'display: flex; align-items: center; justify-content: center;',
            });
            syncBtn.appendChild(createSVG(SYNC_PATH));
            syncBtn.addEventListener('click', async () => {
                syncBtn.disabled = true;
                clearElement(syncBtn);
                syncBtn.appendChild(createSVG(HOURGLASS_PATH));

                await this.siteAdapter.loadAllConversations();
                this.syncConversations(folderSelect.value, false, true);

                syncBtn.disabled = false;
                clearElement(syncBtn);
                syncBtn.appendChild(createSVG(SYNC_PATH));
            });
            toolbar.appendChild(syncBtn);

            // 3. Locate the current conversation button
            const locateBtn = createElement('button', {
                className: 'conversations-toolbar-btn locate',
                id: 'conversations-locate-btn',
                title: this.t('conversationsLocate'),
                style: 'display: flex; align-items: center; justify-content: center;',
            });
            locateBtn.appendChild(createSVG(LOCATE_PATH));
            locateBtn.addEventListener('click', () => this.locateCurrentConversation());
            toolbar.appendChild(locateBtn);

            // 4. Batch mode button
            const batchModeBtn = createElement('button', {
                className: 'conversations-toolbar-btn batch-mode' + (this.batchMode ? ' active' : ''),
                title: this.t('conversationsBatchMode') || 'Batch Mode',
                id: 'conversations-batch-mode-btn',
                style: 'display: flex; align-items: center; justify-content: center;',
            });
            batchModeBtn.appendChild(createSVG(CHECK_BOX_PATH));
            batchModeBtn.addEventListener('click', () => this.toggleBatchMode());
            toolbar.appendChild(batchModeBtn);

            // 5. New folder button
            const addFolderBtn = createElement('button', {
                className: 'conversations-toolbar-btn add-folder',
                title: this.t('conversationsAddFolder') || 'New Folder',
                style: 'display: flex; align-items: center; justify-content: center;',
            });
            addFolderBtn.appendChild(createSVG(ADD_FOLDER_PATH));
            addFolderBtn.addEventListener('click', () => this.showCreateFolderDialog());
            toolbar.appendChild(addFolderBtn);

            content.appendChild(toolbar);

            // search bar
            const searchBar = createElement('div', { className: 'conversations-search-bar' });
            const searchWrapper = createElement('div', { className: 'conversations-search-wrapper' });

            const searchInput = createElement('input', {
                type: 'text',
                className: 'conversations-search-input',
                id: 'conversations-search-input',
                placeholder: this.t('conversationsSearchPlaceholder') || 'Search conversations...',
                value: this.searchQuery || '',
            });

            // Inject placeholder anti-selection style
            const placeholderStyle = document.createElement('style');
            placeholderStyle.textContent = `
                .conversations-search-input::-webkit-input-placeholder { user-select: none; }
                .conversations-search-input::placeholder { user-select: none; }
            `;
            searchWrapper.appendChild(placeholderStyle);

            // Search input anti-shake processing
            let searchTimeout = null;
            searchInput.addEventListener('input', () => {
                updateClearBtn();
                if (searchTimeout) clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.handleSearch(searchInput.value.trim());
                }, 150);
            });

            // Input Group (Input Only)
            const inputGroup = createElement('div', { className: 'conversations-search-input-group' });
            inputGroup.appendChild(searchInput);
            searchWrapper.appendChild(inputGroup);

            // Pinned filter button
            const pinFilterBtn = createElement(
                'div',
                {
                    className: 'conversations-pin-filter-btn' + (this.filterPinned ? ' active' : ''),
                    title: this.t('conversationsFilterPinned') || 'Filter Pinned',
                    style: 'user-select: none;',
                },
                '📌',
            );
            pinFilterBtn.addEventListener('click', () => {
                this.filterPinned = !this.filterPinned;
                pinFilterBtn.classList.toggle('active', this.filterPinned);
                this.handleSearch(this.searchQuery || '');
                updateClearBtn();
            });
            searchWrapper.appendChild(pinFilterBtn);

            // Tag filter button
            const isTagFiltering = this.filterTagIds && this.filterTagIds.size > 0;
            const tagFilterBtn = createElement(
                'div',
                {
                    className: 'conversations-tag-search-btn' + (this.data.tags && this.data.tags.length > 0 ? '' : ' empty') + (isTagFiltering ? ' active' : ''),
                    title: this.t('conversationsFilterByTags') || 'Filter by Tags',
                    style: 'user-select: none;',
                },
                '🏷️',
            );

            // ... tag filter event listener ...

            tagFilterBtn.addEventListener('click', (e) => {
                // ... existing implementation ...
                e.stopPropagation();

                const existingMenu = document.querySelector('.conversations-tag-filter-menu');
                if (existingMenu) {
                    existingMenu.remove();
                    return;
                }

                const menu = createElement('div', {
                    className: 'conversations-tag-filter-menu',
                    'data-trigger': 'search-filter',
                });
                const list = createElement('div', { className: 'conversations-tag-filter-list' }); // Scrollable area

                // Clear options
                if (this.filterTagIds && this.filterTagIds.size > 0) {
                    const clearItem = createElement('div', { className: 'conversations-tag-filter-item' });
                    clearItem.textContent = this.t('conversationsClearTags') || 'Clear Filter';
                    clearItem.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.filterTagIds.clear();
                        tagFilterBtn.classList.remove('active');
                        menu.remove();
                        this.handleSearch(this.searchQuery);
                        updateClearBtn();
                    });
                    list.appendChild(clearItem);
                }

                if (this.data.tags) {
                    this.data.tags.forEach((tag) => {
                        const item = createElement('div', { className: 'conversations-tag-filter-item' });
                        if (this.filterTagIds && this.filterTagIds.has(tag.id)) {
                            item.classList.add('selected');
                        }

                        const dot = createElement('span', {
                            className: 'conversations-tag-dot',
                            style: `background-color: ${tag.color}`,
                        });
                        item.appendChild(dot);

                        // Tag Name Span
                        const nameSpan = createElement('span');
                        nameSpan.textContent = tag.name;
                        item.appendChild(nameSpan);

                        item.addEventListener('click', (e) => {
                            e.stopPropagation();
                            if (!this.filterTagIds) this.filterTagIds = new Set();

                            if (this.filterTagIds.has(tag.id)) {
                                this.filterTagIds.delete(tag.id);
                                item.classList.remove('selected');
                            } else {
                                this.filterTagIds.add(tag.id);
                                item.classList.add('selected');
                            }

                            if (this.filterTagIds.size > 0) tagFilterBtn.classList.add('active');
                            else tagFilterBtn.classList.remove('active');

                            this.handleSearch(this.searchQuery);
                            updateClearBtn();
                        });
                        list.appendChild(item);
                    });
                } else {
                    const emptyItem = createElement('div', {
                        className: 'conversations-tag-filter-item',
                        style: 'color:#9ca3af; cursor:default;',
                    });
                    emptyItem.textContent = this.t('conversationsNoTags') || 'No Tags';
                    list.appendChild(emptyItem);
                }

                menu.appendChild(list);

                // Footer Area
                const footer = createElement('div', { className: 'conversations-tag-filter-footer' });

                const manageItem = createElement('div', { className: 'conversations-tag-filter-item conversations-tag-filter-action' });
                manageItem.textContent = this.t('conversationsManageTags') || 'Manage Tags';
                manageItem.addEventListener('click', () => {
                    menu.remove();
                    this.showTagManagerDialog();
                });
                footer.appendChild(manageItem);
                menu.appendChild(footer);

                // IMPORTANT: Append to wrapper for relative positioning
                searchWrapper.appendChild(menu);

                // Click outside to close
                const closeMenu = (e) => {
                    if (!menu.contains(e.target) && e.target !== tagFilterBtn) {
                        menu.remove();
                        document.removeEventListener('click', closeMenu);
                    }
                };
                setTimeout(() => document.addEventListener('click', closeMenu), 0);
            });
            searchWrapper.appendChild(tagFilterBtn);

            // Global Clear - Moved to far right
            // Re-use clearBtn but change its element type/class logic
            const clearBtn = createElement(
                'div',
                {
                    className: 'conversations-search-clear', // Style updated in CSS
                    id: 'conversations-search-clear',
                    title: this.t('conversationsClearAll') || 'Clear all filters',
                },
                '×',
            );

            clearBtn.addEventListener('click', () => {
                if (clearBtn.classList.contains('disabled')) return;
                searchInput.value = '';
                if (this.filterTagIds) this.filterTagIds.clear();
                this.filterPinned = false;
                tagFilterBtn.classList.remove('active');
                pinFilterBtn.classList.remove('active');
                this.handleSearch('');
                updateClearBtn();
            });
            searchWrapper.appendChild(clearBtn);

            // Update clear button visibility helper
            const updateClearBtn = () => {
                const hasText = searchInput.value.length > 0;
                const hasTags = this.filterTagIds && this.filterTagIds.size > 0;
                const hasPinFilter = this.filterPinned;
                const hasFilter = hasText || hasTags || hasPinFilter;

                // Always visible but disabled if no filter
                clearBtn.classList.toggle('disabled', !hasFilter);
            };
            // Check initial state
            updateClearBtn();

            searchBar.appendChild(searchWrapper);

            // Search result count bar
            const resultBar = createElement('div', {
                className: 'conversations-result-bar',
                id: 'conversations-result-bar',
            });
            if (this.searchQuery && this.searchResult) {
                resultBar.textContent = `${this.searchResult.totalCount} ${this.t('conversationsSearchResult') || 'result(s)'}`;
                resultBar.classList.add('visible');
            }
            searchBar.appendChild(resultBar);

            content.appendChild(searchBar);

            // folder list
            const folderList = this.createFolderListUI();
            content.appendChild(folderList);

            // Bottom batch operation bar (only displayed in batch mode)
            if (this.batchMode) {
                const batchBar = createElement('div', {
                    className: 'conversations-batch-bar',
                    id: 'conversations-batch-bar',
                });
                // Determine whether to display based on the selected number
                batchBar.style.display = this.selectedIds.size > 0 ? 'flex' : 'none';

                const batchInfo = createElement(
                    'span',
                    { className: 'conversations-batch-info', id: 'conversations-batch-info' },
                    (this.t('batchSelected') || 'Selected {n}').replace('{n}', this.selectedIds.size),
                );
                batchBar.appendChild(batchInfo);

                const batchBtns = createElement('div', { className: 'conversations-batch-btns' });

                // Unified icon button style
                const iconBtnStyle = 'padding: 4px 6px; min-width: auto; margin-left: 4px;';

                // 1. Copy Markdown (high frequency, safe)
                const batchCopyBtn = createElement(
                    'button',
                    {
                        className: 'conversations-batch-btn',
                        title: this.t('exportToClipboard') || 'Copy Markdown',
                        style: iconBtnStyle,
                    },
                    '📋',
                );
                batchCopyBtn.addEventListener('click', () => this.exportConversations('clipboard'));
                batchBtns.appendChild(batchCopyBtn);

                // 2. Export menu (high frequency, security)
                const batchExportBtn = createElement(
                    'button',
                    {
                        className: 'conversations-batch-btn',
                        title: this.t('batchExport') || 'Export',
                        style: iconBtnStyle,
                    },
                    '📤',
                );
                batchExportBtn.addEventListener('click', (e) => this.showExportMenu(e.target));
                batchBtns.appendChild(batchExportBtn);

                // 3. Mobile (Management)
                const batchMoveBtn = createElement(
                    'button',
                    {
                        className: 'conversations-batch-btn',
                        title: this.t('batchMove') || 'Move',
                        style: iconBtnStyle,
                    },
                    '📂',
                );
                batchMoveBtn.addEventListener('click', () => this.batchMove());
                batchBtns.appendChild(batchMoveBtn);

                // 4. Delete
                const batchDeleteBtn = createElement(
                    'button',
                    {
                        className: 'conversations-batch-btn danger',
                        title: this.t('batchDelete') || 'Delete',
                        style: iconBtnStyle,
                    },
                    '🗑️',
                );
                batchDeleteBtn.addEventListener('click', () => this.batchDelete());
                batchBtns.appendChild(batchDeleteBtn);

                // exit button
                const batchCancelBtn = createElement(
                    'button',
                    {
                        className: 'conversations-batch-btn cancel',
                        title: this.t('batchExit') || 'Exit',
                        style: iconBtnStyle,
                    },
                    '❌',
                );
                batchCancelBtn.addEventListener('click', () => this.clearSelection());
                batchBtns.appendChild(batchCancelBtn);

                batchBar.appendChild(batchBtns);
                content.appendChild(batchBar);
            }

            container.appendChild(content);
        }

        /**
         * Create folder list UI*/
        createFolderListUI() {
            const container = createElement('div', { className: 'conversations-folder-list' });

            if (!this.data || !this.data.folders || this.data.folders.length === 0) {
                const empty = createElement('div', { className: 'conversations-empty' }, this.t('conversationsEmpty'));
                container.appendChild(empty);
                return container;
            }

            // Filtering logic in search mode
            const isSearching = !!this.searchResult;
            const { folderMatches, conversationMatches, conversationFolderMap } = this.searchResult || {};

            // Calculate which folders have matching sessions when searching (needs to expand the parent)
            const foldersWithMatchedConversations = new Set();
            if (isSearching && conversationFolderMap) {
                conversationFolderMap.forEach((folderId) => {
                    foldersWithMatchedConversations.add(folderId);
                });
            }

            let hasVisibleItems = false;

            this.data.folders.forEach((folder, index) => {
                // Search filtering: Determine whether a folder should be displayed
                if (isSearching) {
                    const folderDirectMatch = folderMatches?.has(folder.id);
                    const hasMatchedChildren = foldersWithMatchedConversations.has(folder.id);
                    if (!folderDirectMatch && !hasMatchedChildren) {
                        return; // Skip unmatched folders
                    }
                }

                hasVisibleItems = true;

                // folder item
                const folderItem = this.createFolderItem(folder, index);
                container.appendChild(folderItem);

                // When searching: If there is a matching session, it will be automatically expanded, otherwise only the folder will be displayed.
                const hasMatchedConvs = isSearching && foldersWithMatchedConversations.has(folder.id);
                const shouldExpand = isSearching ? hasMatchedConvs : this.expandedFolderId === folder.id;

                // Session list container
                const conversationList = createElement('div', {
                    className: 'conversations-list',
                    'data-folder-id': folder.id,
                    style: shouldExpand ? 'display: block;' : 'display: none;',
                });
                container.appendChild(conversationList);

                // If expanded, render the session list
                if (shouldExpand) {
                    folderItem.classList.add('expanded');
                    this.renderConversationList(folder.id, conversationList);
                }

                // Bind expansion logic (can be switched in non-search mode or by clicking in the search results)
                folderItem.addEventListener('click', (e) => {
                    if (e.target.closest('button')) return; // Avoid clicking button triggers

                    // Collapse other folders and update memory
                    container.querySelectorAll('.conversations-folder-item.expanded').forEach((el) => {
                        if (el !== folderItem) {
                            el.classList.remove('expanded');
                            const otherList = container.querySelector(`.conversations-list[data-folder-id="${el.dataset.folderId}"]`);
                            if (otherList) otherList.style.display = 'none';
                        }
                    });

                    const isExpanded = folderItem.classList.toggle('expanded');
                    // Memory expanded state
                    this.expandedFolderId = isExpanded ? folder.id : null;

                    if (isExpanded) {
                        // Refresh count (make sure it matches the actual number of sessions, filter by site+CID)
                        const currentCid = this.siteAdapter.getCurrentCid ? this.siteAdapter.getCurrentCid() : null;
                        const count = Object.values(this.data.conversations).filter((c) => c.folderId === folder.id && this.matchesCid(c, currentCid)).length;
                        const countSpan = folderItem.querySelector('.conversations-folder-count');
                        if (countSpan) countSpan.textContent = `(${count})`;

                        this.renderConversationList(folder.id, conversationList);
                        conversationList.style.display = 'block';
                    } else {
                        conversationList.style.display = 'none';
                    }
                });
            });

            // Search results show no results
            if (isSearching && !hasVisibleItems) {
                const noResult = createElement('div', { className: 'conversations-empty' }, this.t('conversationsNoSearchResult') || 'No matching results');
                container.appendChild(noResult);
            }

            return container;
        }

        /**
         * Create a single folder item * @param {number} index The index of the folder in the array*/
        createFolderItem(folder, index) {
            // Use CSS variables to support dark mode
            // Rainbow color switch: On by default, use unified solid color when turned off (--gh-bg)
            const useRainbow = this.settings.conversations?.folderRainbow !== false;
            const bgVar = folder.isDefault ? 'var(--gh-folder-bg-default)' : useRainbow ? `var(--gh-folder-bg-${index % 8})` : 'var(--gh-bg)';

            const item = createElement('div', {
                className: 'conversations-folder-item' + (folder.isDefault ? ' default' : ''),
                'data-folder-id': folder.id,
                style: `background: ${bgVar};`,
            });

            // Folder information (icon + name)
            let folderName = folder.name.replace(folder.icon, '').trim();
            if (folder.id === 'inbox') {
                folderName = this.t('inboxName');
            }
            const info = createElement('div', { className: 'conversations-folder-info' });

            // Select all checkbox (only displayed in batch mode)
            if (this.batchMode) {
                // Get the current CID (valid only for Gemini Business)
                const currentCid = this.siteAdapter.getCurrentCid ? this.siteAdapter.getCurrentCid() : null;
                // Only process matching sessions in search mode (also filter by CID)
                let conversationsInFolder = Object.values(this.data.conversations).filter((c) => c.folderId === folder.id && this.matchesCid(c, currentCid));
                if (this.searchResult) {
                    conversationsInFolder = conversationsInFolder.filter((c) => this.searchResult.conversationMatches?.has(c.id));
                }

                const allSelected = conversationsInFolder.length > 0 && conversationsInFolder.every((c) => this.selectedIds.has(c.id));
                const someSelected = !allSelected && conversationsInFolder.some((c) => this.selectedIds.has(c.id));

                const checkbox = createElement('input', {
                    type: 'checkbox',
                    className: 'conversations-folder-checkbox',
                });
                checkbox.checked = allSelected;
                if (someSelected) checkbox.indeterminate = true;

                checkbox.addEventListener('click', (e) => e.stopPropagation());
                checkbox.addEventListener('change', () => {
                    if (checkbox.checked) {
                        // Select all (matches only)
                        conversationsInFolder.forEach((c) => this.selectedIds.add(c.id));
                    } else {
                        // Select none (matches only)
                        conversationsInFolder.forEach((c) => this.selectedIds.delete(c.id));
                    }
                    this.createUI(); // Redraw using createUI to update state
                });
                info.appendChild(checkbox);
            }

            info.appendChild(
                createElement(
                    'span',
                    {
                        className: 'conversations-folder-icon',
                        style: 'user-select: none;',
                    },
                    folder.icon,
                ),
            );

            // Folder name (supports search highlighting)
            const nameSpan = createElement('span', {
                className: 'conversations-folder-name',
                title: folderName,
            });
            if (this.searchQuery && this.searchResult?.folderMatches?.has(folder.id)) {
                nameSpan.appendChild(this.highlightText(folderName, this.searchQuery));
            } else {
                nameSpan.textContent = folderName;
            }
            info.appendChild(nameSpan);

            // Up and down sort buttons (displayed on the right side of the name area when suspended, taking up no space)
            if (!folder.isDefault) {
                const orderBtns = createElement('div', {
                    className: 'conversations-folder-order-btns',
                    style: 'user-select: none;',
                });

                const upBtn = createElement(
                    'button',
                    {
                        className: 'conversations-folder-order-btn',
                        title: this.t('moveUp') || 'Move Up',
                    },
                    '↑',
                );
                if (index <= 1) upBtn.disabled = true;
                upBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (!upBtn.disabled) this.moveFolderUp(folder.id);
                });

                const downBtn = createElement(
                    'button',
                    {
                        className: 'conversations-folder-order-btn',
                        title: this.t('moveDown') || 'Move Down',
                    },
                    '↓',
                );
                if (index >= this.data.folders.length - 1) downBtn.disabled = true;
                downBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (!downBtn.disabled) this.moveFolderDown(folder.id);
                });

                orderBtns.appendChild(upBtn);
                orderBtns.appendChild(downBtn);
                info.appendChild(orderBtns);
            }

            item.appendChild(info);

            // Right control area (count + menu button)
            const controls = createElement('div', { className: 'conversations-folder-controls' });

            // Get the current CID (only valid for Gemini Business) - reuse the variables above or get it again
            const cidForCount = this.siteAdapter.getCurrentCid ? this.siteAdapter.getCurrentCid() : null;
            // Session count (shows the number of matches in search mode while filtering by CID)
            let count = Object.values(this.data.conversations).filter((c) => c.folderId === folder.id && this.matchesCid(c, cidForCount)).length;
            if (this.searchResult) {
                count = Object.values(this.data.conversations).filter((c) => c.folderId === folder.id && this.matchesCid(c, cidForCount) && this.searchResult.conversationMatches?.has(c.id)).length;
            }
            controls.appendChild(createElement('span', { className: 'conversations-folder-count' }, `(${count})`));

            // Action menu button (always rendered to maintain alignment, folder hidden by default)
            const menuBtn = createElement(
                'button',
                {
                    className: 'conversations-folder-menu-btn',
                    style: 'user-select: none;',
                },
                '⋯',
            );
            if (folder.isDefault) {
                menuBtn.style.visibility = 'hidden';
                menuBtn.style.pointerEvents = 'none'; // Avoid blocking clicks
            } else {
                menuBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.showFolderMenu(folder, menuBtn);
                });
            }
            controls.appendChild(menuBtn);

            item.appendChild(controls);

            return item;
        }

        /**
         * Get the sidebar session order * @returns {Array<string>} array of session IDs, arranged in sidebar DOM order*/
        getSidebarConversationOrder() {
            const config = this.siteAdapter.getConversationObserverConfig?.();
            if (!config) return [];

            const elements = DOMToolkit.query(config.selector, { all: true, shadow: config.shadow });
            return Array.from(elements)
                .map((el) => config.extractInfo?.(el)?.id)
                .filter(Boolean);
        }

        /**
         * Session list under render folder*/
        renderConversationList(folderId, container) {
            clearElement(container);

            // Get the current CID (valid only for Gemini Business)
            const currentCid = this.siteAdapter.getCurrentCid ? this.siteAdapter.getCurrentCid() : null;

            // Get the sessions under this folder (filtered by CID)
            let conversations = Object.values(this.data.conversations).filter((c) => c.folderId === folderId && this.matchesCid(c, currentCid));

            // Filter unmatched sessions in search mode
            const isSearching = !!this.searchResult;
            if (isSearching) {
                const { conversationMatches } = this.searchResult;
                conversations = conversations.filter((c) => conversationMatches?.has(c.id));
            }

            if (conversations.length === 0) {
                const empty = createElement('div', { className: 'conversations-list-empty' }, this.t('conversationsEmpty') || 'No conversations yet');
                container.appendChild(empty);
                return;
            }

            // Get sidebar order
            const sidebarOrder = this.getSidebarConversationOrder();

            // Sorting: Top priority, the rest in sidebar order
            conversations.sort((a, b) => {
                // Top priority
                if (a.pinned && !b.pinned) return -1;
                if (!a.pinned && b.pinned) return 1;

                // Order by sidebar
                const indexA = sidebarOrder.indexOf(a.id);
                const indexB = sidebarOrder.indexOf(b.id);
                // Put items that are not in the sidebar last
                if (indexA === -1 && indexB === -1) return (b.updatedAt || 0) - (a.updatedAt || 0);
                if (indexA === -1) return 1;
                if (indexB === -1) return -1;
                return indexA - indexB;
            });

            conversations.forEach((conv) => {
                const item = this.createConversationItem(conv);
                container.appendChild(item);
            });
        }

        /**
         * Create a single session item*/
        createConversationItem(conv) {
            const item = createElement('div', { className: 'conversations-item', 'data-id': conv.id });
            // New Layout: Flex Column
            // Row 1: Content (Title + Checkbox) ----- Actions (Time + Menu)
            // Row 2: Tags

            // Container for Row 1

            // Checkbox
            if (this.batchMode) {
                const checkbox = createElement('input', {
                    type: 'checkbox',
                    className: 'conversations-item-checkbox',
                });
                checkbox.checked = this.selectedIds.has(conv.id);
                checkbox.addEventListener('click', (e) => e.stopPropagation());
                checkbox.addEventListener('change', () => {
                    if (checkbox.checked) this.selectedIds.add(conv.id);
                    else this.selectedIds.delete(conv.id);
                    this.updateBatchActionBar();
                });
                item.appendChild(checkbox);
            }

            // Title
            const title = createElement('span', {
                className: 'conversations-item-title',
                title: conv.title,
                style: 'user-select: none;',
            });
            // Top logo
            const displayTitle = conv.pinned ? `📌 ${conv.title || 'Untitled'}` : conv.title || 'Untitled';
            if (this.searchQuery && this.searchResult?.conversationMatches?.has(conv.id)) {
                if (conv.pinned) title.appendChild(document.createTextNode('📌 '));
                title.appendChild(this.highlightText(conv.title || 'Untitled', this.searchQuery));
            } else {
                title.textContent = displayTitle;
            }
            title.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.batchMode) {
                    const checkbox = item.querySelector('.conversations-item-checkbox');
                    if (checkbox) {
                        checkbox.click();
                    }
                    return;
                }
                // Try finding and clicking in the sidebar (supports Shadow DOM penetration)
                // Method 1: Search by jslog attribute (Gemini Standard Edition)
                let sidebarItem = DOMToolkit.query(`.conversation[jslog*="${conv.id}"]`, { shadow: true });
                // Method 2: Traverse all session elements and match by menu button ID (Gemini Business)
                // Note: closest() may be invalid in Shadow DOM, so it needs to be traversed
                if (!sidebarItem) {
                    const conversations = DOMToolkit.query('.conversation', { all: true, shadow: true });
                    for (const convEl of conversations) {
                        const menuBtn = convEl.querySelector(`#menu-${conv.id}`) || convEl.querySelector(`.conversation-action-menu-button[id="menu-${conv.id}"]`);
                        if (menuBtn) {
                            sidebarItem = convEl;
                            break;
                        }
                    }
                }
                if (sidebarItem) {
                    const btn = sidebarItem.querySelector('button.list-item') || sidebarItem.querySelector('button');
                    if (btn) btn.click();
                    else sidebarItem.click();
                } else if (conv.url) {
                    window.location.href = conv.url;
                }
            });
            item.appendChild(title);

            // Tags (Insert after title)
            if (conv.tagIds && conv.tagIds.length > 0 && this.data.tags) {
                const tagList = createElement('div', {
                    className: 'conversations-tag-list',
                    style: 'user-select: none;',
                });
                conv.tagIds.forEach((tagId) => {
                    const tagDef = this.data.tags.find((t) => t.id === tagId);
                    if (tagDef) {
                        const tagEl = createElement(
                            'span',
                            {
                                className: 'conversations-tag',
                                style: `background-color: ${tagDef.color || '#9ca3af'}`,
                            },
                            tagDef.name,
                        );
                        tagList.appendChild(tagEl);
                    }
                });
                if (tagList.children.length > 0) {
                    item.appendChild(tagList);
                }
            }

            // Right side of Top Row: Time + Menu
            const metaContainer = createElement('div', { className: 'conversations-item-meta' });

            const time = createElement('span', { className: 'conversations-item-time' }, this.formatTime(conv.updatedAt));
            metaContainer.appendChild(time);

            const menuBtn = createElement(
                'button',
                {
                    className: 'conversations-item-menu-btn',
                    style: 'user-select: none;',
                },
                '⋯',
            );
            menuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showConversationMenu(conv, menuBtn);
            });
            metaContainer.appendChild(menuBtn);
            item.appendChild(metaContainer);

            return item;
        }

        /**
         * Show session action menu*/
        showConversationMenu(conv, anchorEl) {
            // Remove existing menu
            document.querySelectorAll('.conversations-item-menu').forEach((m) => m.remove());

            const menu = createElement('div', { className: 'conversations-item-menu' });

            // Rename
            const renameBtn = createElement('button', {}, this.t('conversationsRename') || 'Rename');
            renameBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                menu.remove();
                this.showRenameConversationDialog(conv);
            });
            menu.appendChild(renameBtn);

            // Pin/unpin
            const pinText = conv.pinned ? this.t('conversationsUnpin') || 'Unpin' : this.t('conversationsPin') || 'Pin📌';
            const pinBtn = createElement('button', {}, pinText);
            pinBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                menu.remove();
                this.toggleConversationPin(conv);
            });
            menu.appendChild(pinBtn);

            // Set label
            const tagBtn = createElement('button', {}, this.t('conversationsSetTags') || 'Set Tags');
            tagBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                menu.remove();
                this.showTagManagerDialog(conv);
            });
            menu.appendChild(tagBtn);

            // Move to...
            const moveBtn = createElement('button', {}, this.t('conversationsMoveTo') || 'Move to...');
            moveBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                menu.remove();
                this.showMoveToFolderDialog(conv);
            });
            menu.appendChild(moveBtn);

            // Delete
            const deleteBtn = createElement('button', { className: 'danger' }, this.t('conversationsDelete') || 'Delete');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                menu.remove();
                this.confirmDeleteConversation(conv);
            });
            menu.appendChild(deleteBtn);

            // Locate menu
            const rect = anchorEl.getBoundingClientRect();
            menu.style.position = 'fixed';
            menu.style.top = `${rect.bottom + 4}px`;
            menu.style.right = `${window.innerWidth - rect.right}px`;

            document.body.appendChild(menu);

            // Click outside to close
            const closeHandler = (e) => {
                if (!menu.contains(e.target) && e.target !== anchorEl) {
                    menu.remove();
                    document.removeEventListener('click', closeHandler);
                }
            };
            setTimeout(() => document.addEventListener('click', closeHandler), 0);
        }

        /**
         * Toggle conversation top status*/
        toggleConversationPin(conv) {
            const stored = this.data.conversations[conv.id];
            if (!stored) return;

            stored.pinned = !stored.pinned;
            stored.updatedAt = Date.now();
            this.saveData();

            // Refresh UI
            this.createUI();

            // show hint
            const message = stored.pinned ? this.t('conversationsPinned') || 'Pinned' : this.t('conversationsUnpinned') || 'Unpinned';
            showToast(message);
        }

        /**
         * Show the rename session dialog box*/
        showRenameConversationDialog(conv) {
            const overlay = createElement('div', { className: 'conversations-dialog-overlay' });
            const dialog = createElement('div', { className: 'conversations-dialog' });

            // Title
            dialog.appendChild(createElement('div', { className: 'conversations-dialog-title' }, this.t('conversationsRename') || 'Rename'));

            // Input box area
            const inputSection = createElement('div', { className: 'conversations-dialog-section' });
            inputSection.appendChild(createElement('label', {}, this.t('conversationsFolderName') || 'Name'));
            const nameInput = createElement('input', {
                type: 'text',
                className: 'conversations-dialog-input',
                value: conv.title || '',
                placeholder: this.t('conversationsFolderNamePlaceholder') || 'Enter folder name',
            });
            inputSection.appendChild(nameInput);
            dialog.appendChild(inputSection);

            // button
            const buttons = createElement('div', { className: 'conversations-dialog-buttons' });
            const cancelBtn = createElement('button', { className: 'conversations-dialog-btn cancel' }, this.t('cancel') || 'Cancel');
            cancelBtn.addEventListener('click', () => overlay.remove());

            const confirmBtn = createElement('button', { className: 'conversations-dialog-btn confirm' }, this.t('confirm') || 'Confirm');
            confirmBtn.addEventListener('click', () => {
                const newTitle = nameInput.value.trim();
                if (newTitle && newTitle !== conv.title) {
                    this.renameConversation(conv.id, newTitle);
                }
                overlay.remove();
            });

            buttons.appendChild(cancelBtn);
            buttons.appendChild(confirmBtn);
            dialog.appendChild(buttons);

            overlay.appendChild(dialog);
            document.body.appendChild(overlay);

            // Focus and select all
            nameInput.focus();
            nameInput.select();

            // ESC close
            overlay.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') overlay.remove();
                if (e.key === 'Enter') confirmBtn.click();
            });
        }

        /**
         * Rename session*/
        renameConversation(convId, newTitle) {
            const conv = this.data.conversations[convId];
            if (!conv) return;

            const oldTitle = conv.title;
            conv.title = newTitle;
            conv.updatedAt = Date.now();
            this.saveData();
            this.createUI();
            showToast(this.t('conversationsFolderRenamed') || 'Folder renamed');

            // Determine whether to sync to the cloud based on settings
            if (this.settings?.conversations?.syncRenameToCloud) {
                this.syncRenameToCloud(convId, newTitle, oldTitle);
            }
        }

        /**
         * Synchronize rename to cloud (sidebar)         */
        syncRenameToCloud(convId, newTitle, oldTitle) {
            // Try to find the corresponding session in the sidebar and trigger the rename
            const sidebarItem = DOMToolkit.query(`.conversation[jslog*="${convId}"]`);
            if (sidebarItem) {
                // Try to simulate right-click menu or editing operation
                // Due to the complex structure of the sidebar, only the prompts are printed here for the time being.
                console.log(`[ConversationManager] Cloud sync rename: ${oldTitle} -> ${newTitle}`);
                // TODO: Implement actual sidebar renaming operation
            }
        }

        /**
         * Confirm session deletion         */
        confirmDeleteConversation(conv) {
            this.showConfirmDialog(this.t('conversationsDelete') || 'Delete', `Are you sure you want to delete conversation "${conv.title}"?`, () => this.deleteConversation(conv.id));
        }

        /**
         * Delete session*/
        deleteConversation(convId) {
            const conv = this.data.conversations[convId];
            if (!conv) return;

            delete this.data.conversations[convId];
            this.saveData();
            this.createUI();
            showToast(this.t('conversationsDeleted') || 'Removed');

            // Determine whether to synchronize cloud deletions based on settings
            if (this.settings?.conversations?.syncDeleteToCloud) {
                this.syncDeleteToCloud(convId);
            }
        }

        /**
         * Synchronize deletions to the cloud (sidebar)*/
        syncDeleteToCloud(convId) {
            // Try to find the corresponding session in the sidebar and trigger deletion
            const sidebarItem = DOMToolkit.query(`.conversation[jslog*="${convId}"]`);
            if (sidebarItem) {
                console.log(`[ConversationManager] Cloud sync delete conversation: ${convId}`);
                // TODO: Implement the actual sidebar deletion operation
            }
        }

        /**
         * Update bottom batch operation bar status*/
        updateBatchActionBar() {
            const batchBar = document.getElementById('conversations-batch-bar');
            const batchInfo = document.getElementById('conversations-batch-info');
            if (!batchBar || !batchInfo) return;

            const count = this.selectedIds.size;
            if (count > 0) {
                batchBar.style.display = 'flex';
                batchInfo.textContent = (this.t('batchSelected') || 'Selected {n}').replace('{n}', count);
            } else {
                batchBar.style.display = 'none';
            }
        }

        /**
         * Locate the current conversation * Get the sessionId from the URL, find the corresponding item in the conversation list and highlight it*/
        async locateCurrentConversation() {
            // 1. Get the current session ID
            const sessionId = this.siteAdapter.getSessionId();
            if (!sessionId || sessionId === 'default' || sessionId === 'app') {
                showToast(this.t('conversationsLocateNewChat'));
                return;
            }

            // 2. Get the current CID (Business only)
            const currentCid = this.siteAdapter.getCurrentCid?.() || null;

            // 3. Find in the data
            let conv = this.data.conversations[sessionId];

            // 4. If not found, try automatic synchronization
            if (!conv) {
                showToast(this.t('conversationsLocateNotFound'));

                // Get the positioning button and display the loading state
                const locateBtn = this.container.querySelector('#conversations-locate-btn');
                const LOCATE_PATH =
                    'M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0 0 13 3.06V1h-2v2.06A8.994 8.994 0 0 0 3.06 11H1v2h2.06A8.994 8.994 0 0 0 11 20.94V23h2v-2.06A8.994 8.994 0 0 0 20.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z';
                const HOURGLASS_PATH = 'M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zm-4-5l-4-4V4h8v3.5l-4 4z';

                if (locateBtn) {
                    locateBtn.disabled = true;
                    clearElement(locateBtn);
                    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                    svg.setAttribute('viewBox', '0 0 24 24');
                    svg.setAttribute('fill', 'currentColor');
                    svg.setAttribute('width', '18');
                    svg.setAttribute('height', '18');
                    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                    path.setAttribute('d', HOURGLASS_PATH);
                    svg.appendChild(path);
                    locateBtn.appendChild(svg);
                }

                // Perform synchronization
                const folderSelect = this.container.querySelector('#conversations-folder-select');
                const targetFolderId = folderSelect?.value || 'inbox';
                await this.siteAdapter.loadAllConversations();
                this.syncConversations(targetFolderId, true, false); // silent sync

                // Restore button state
                if (locateBtn) {
                    locateBtn.disabled = false;
                    clearElement(locateBtn);
                    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                    svg.setAttribute('viewBox', '0 0 24 24');
                    svg.setAttribute('fill', 'currentColor');
                    svg.setAttribute('width', '18');
                    svg.setAttribute('height', '18');
                    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                    path.setAttribute('d', LOCATE_PATH);
                    svg.appendChild(path);
                    locateBtn.appendChild(svg);
                }

                // Find again
                conv = this.data.conversations[sessionId];
                if (!conv) {
                    showToast(this.t('conversationsLocateSyncFailed'));
                    return;
                }
            }

            // 5. Check whether the CID matches (Business multi-team scenario)
            // Note: If the session has no cid (old data), or is not currently in team mode, the check is skipped
            if (currentCid && conv.cid && conv.cid !== currentCid) {
                showToast(this.t('conversationsLocateWrongTeam') || 'This conversation belongs to another team');
                return;
            }

            // 6. Expand the corresponding folder (rebuild the UI only when needed to avoid jitter)
            const targetFolderId = conv.folderId || 'inbox';
            const needsExpand = this.expandedFolderId !== targetFolderId;

            if (needsExpand) {
                this.expandedFolderId = targetFolderId;
                this.createUI();
            }

            // 7. Delay execution of scrolling and highlighting (waiting for DOM rendering to complete)
            const doHighlight = () => {
                const item = this.container.querySelector(`.conversations-item[data-id="${sessionId}"]`);
                if (item) {
                    // 1. Find the inner scrolling container (.conversations-list) where the conversation is located
                    const conversationsList = item.closest('.conversations-list');
                    if (conversationsList) {
                        // Scroll the inner container to center the session item
                        const itemRect = item.getBoundingClientRect();
                        const listRect = conversationsList.getBoundingClientRect();
                        const scrollOffset = itemRect.top - listRect.top - listRect.height / 2 + itemRect.height / 2;
                        conversationsList.scrollBy({ top: scrollOffset, behavior: 'smooth' });
                    }

                    // 2. Also ensure that the outer folder list is also scrolled to the correct position
                    const folderList = this.container.querySelector('.conversations-folder-list');
                    const folderItem = item.closest('.conversations-folder-item');
                    if (folderList && folderItem) {
                        const folderRect = folderItem.getBoundingClientRect();
                        const outerRect = folderList.getBoundingClientRect();
                        // If the folder is not within the visible area, scroll to the visible position
                        if (folderRect.top < outerRect.top || folderRect.bottom > outerRect.bottom) {
                            const scrollOffset = folderRect.top - outerRect.top - 20; // Leave 20px margin at the top
                            folderList.scrollBy({ top: scrollOffset, behavior: 'smooth' });
                        }
                    }

                    // Highlight effect
                    item.classList.add('locate-highlight');
                    setTimeout(() => item.classList.remove('locate-highlight'), 2000);
                    showToast(this.t('conversationsLocateSuccess'));
                }
            };

            // If the UI is rebuilt, wait for the next frame; otherwise execute directly
            if (needsExpand) {
                requestAnimationFrame(doHighlight);
            } else {
                doHighlight();
            }
        }

        /**
         * Switch batch mode*/
        toggleBatchMode() {
            this.batchMode = !this.batchMode;
            if (!this.batchMode) {
                this.selectedIds.clear();
            }
            this.createUI();
            // Restore a previously expanded folder
            if (this.expandedFolderId) {
                const folderHeader = this.container.querySelector(`.conversations-folder-header[data-folder-id="${this.expandedFolderId}"]`);
                if (folderHeader) folderHeader.click();
            }
        }

        /**
         * Clear selection and exit batch mode*/
        clearSelection() {
            this.selectedIds.clear();
            this.batchMode = false;
            this.createUI();
            // Restore a previously expanded folder
            if (this.expandedFolderId) {
                const folderHeader = this.container.querySelector(`.conversations-folder-header[data-folder-id="${this.expandedFolderId}"]`);
                if (folderHeader) folderHeader.click();
            }
        }

        /**
         * Move sessions in bulk*/
        batchMove() {
            if (this.selectedIds.size === 0) return;

            const overlay = createElement('div', { className: 'conversations-dialog-overlay' });
            const dialog = createElement('div', { className: 'conversations-dialog' });
            dialog.appendChild(createElement('div', { className: 'conversations-dialog-title' }, `Move ${this.selectedIds.size} conversation(s) to...`));

            // Search box + New folder button
            const searchRow = createElement('div', {
                style: 'display: flex; gap: 8px; margin-bottom: 8px; align-items: center;',
            });
            const searchInput = createElement('input', {
                type: 'text',
                className: 'conversations-dialog-search',
                placeholder: 'Search folders...',
                style: 'flex: 1; padding: 8px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 4px; box-sizing: border-box; font-size: 13px;',
            });
            const addFolderBtn = createElement('button', {
                className: 'conversations-dialog-add-folder-btn',
                title: this.t('conversationsAddFolder') || 'New Folder',
                style: 'width: 36px; height: 36px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 4px; background: var(--gh-bg, white); cursor: pointer; display: flex; align-items: center; justify-content: center;',
            });
            const addSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            addSvg.setAttribute('viewBox', '0 0 24 24');
            addSvg.setAttribute('fill', 'var(--gh-text-secondary, #6b7280)');
            addSvg.setAttribute('width', '18');
            addSvg.setAttribute('height', '18');
            const addPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            addPath.setAttribute('d', 'M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-1 8h-3v3h-2v-3h-3v-2h3V9h2v3h3v2z');
            addSvg.appendChild(addPath);
            addFolderBtn.appendChild(addSvg);
            addFolderBtn.addEventListener('click', () => {
                overlay.remove();
                this.showCreateFolderDialog();
            });
            searchRow.appendChild(searchInput);
            searchRow.appendChild(addFolderBtn);
            dialog.appendChild(searchRow);

            // folder list container
            const list = createElement('div', { className: 'conversations-folder-select-list' });

            // render list function
            const renderList = (filter = '') => {
                clearElement(list);
                this.data.folders.forEach((folder) => {
                    const folderName = folder.name.replace(folder.icon, '').trim();
                    if (filter && !folderName.toLowerCase().includes(filter.toLowerCase())) return;

                    const item = createElement('div', { className: 'conversations-folder-select-item' }, `${folder.icon} ${folderName}`);
                    item.addEventListener('click', () => {
                        // Batch move
                        this.selectedIds.forEach((convId) => {
                            if (this.data.conversations[convId]) {
                                this.data.conversations[convId].folderId = folder.id;
                                this.data.conversations[convId].updatedAt = Date.now();
                            }
                        });
                        this.saveData();
                        overlay.remove();
                        showToast(this.t('batchMoveSuccess', { count: this.selectedIds.size, folder: folder.name }));
                        this.clearSelection();
                        this.createUI();
                    });
                    list.appendChild(item);
                });
            };

            // initial rendering
            renderList();

            // Search events
            searchInput.addEventListener('input', (e) => {
                renderList(e.target.value);
            });

            dialog.appendChild(list);

            // Cancel button
            const btns = createElement('div', { className: 'conversations-dialog-buttons' });
            const cancelBtn = createElement('button', { className: 'conversations-dialog-btn cancel' }, this.t('cancel') || 'Cancel');
            cancelBtn.addEventListener('click', () => overlay.remove());
            btns.appendChild(cancelBtn);
            dialog.appendChild(btns);

            overlay.appendChild(dialog);
            document.body.appendChild(overlay);
            searchInput.focus();
        }

        /**
         * Delete sessions in batches*/
        batchDelete() {
            if (this.selectedIds.size === 0) return;

            this.showConfirmDialog('Batch Delete', `Are you sure you want to delete the selected ${this.selectedIds.size} conversation(s)?`, () => {
                const count = this.selectedIds.size;
                this.selectedIds.forEach((convId) => {
                    if (this.data.conversations[convId]) {
                        delete this.data.conversations[convId];
                    }
                });
                this.saveData();
                showToast(this.t('batchDeleteSuccess', { count }));
                this.clearSelection();
                this.createUI();
            });
        }

        /**
         * Display the export format selection menu * @param {HTMLElement} anchorEl anchor element*/
        showExportMenu(anchorEl) {
            // Remove existing menu
            document.querySelectorAll('.conversations-export-menu').forEach((m) => m.remove());

            const menu = createElement('div', { className: 'conversations-export-menu' });
            // Menu style
            Object.assign(menu.style, {
                position: 'absolute',
                background: 'var(--gh-bg, white)',
                border: '1px solid var(--gh-border, #e5e7eb)',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                padding: '4px',
                minWidth: '140px',
                zIndex: '100',
            });

            // Button common style
            const btnStyle = {
                display: 'block',
                width: '100%',
                padding: '8px 12px',
                textAlign: 'left',
                background: 'none',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '13px',
                color: 'var(--gh-text, #374151)',
            };

            // Markdown options
            const mdBtn = createElement('button', {}, '📝 ' + (this.t('exportToMarkdown') || 'Markdown'));
            Object.assign(mdBtn.style, btnStyle);
            mdBtn.addEventListener('mouseenter', () => (mdBtn.style.background = 'var(--gh-bg-hover, #f3f4f6)'));
            mdBtn.addEventListener('mouseleave', () => (mdBtn.style.background = 'none'));
            mdBtn.addEventListener('click', async () => {
                menu.remove();
                await this.exportConversations('markdown');
            });
            menu.appendChild(mdBtn);

            // JSON options
            const jsonBtn = createElement('button', {}, '📋 ' + (this.t('exportToJSON') || 'JSON'));
            Object.assign(jsonBtn.style, btnStyle);
            jsonBtn.addEventListener('mouseenter', () => (jsonBtn.style.background = 'var(--gh-bg-hover, #f3f4f6)'));
            jsonBtn.addEventListener('mouseleave', () => (jsonBtn.style.background = 'none'));
            jsonBtn.addEventListener('click', async () => {
                menu.remove();
                await this.exportConversations('json');
            });
            menu.appendChild(jsonBtn);

            // TXT option
            const txtBtn = createElement('button', {}, '📄 ' + (this.t('exportToTXT') || 'TXT'));
            Object.assign(txtBtn.style, btnStyle);
            txtBtn.addEventListener('mouseenter', () => (txtBtn.style.background = 'var(--gh-bg-hover, #f3f4f6)'));
            txtBtn.addEventListener('mouseleave', () => (txtBtn.style.background = 'none'));
            txtBtn.addEventListener('click', async () => {
                menu.remove();
                await this.exportConversations('txt');
            });
            menu.appendChild(txtBtn);

            // Positioning menu (pops up relative to button)
            const parentRect = this.container.getBoundingClientRect();
            const btnRect = anchorEl.getBoundingClientRect();
            menu.style.bottom = `${parentRect.bottom - btnRect.top + 4}px`;
            menu.style.left = `${btnRect.left - parentRect.left}px`;

            this.container.appendChild(menu);

            // Click outside to close
            const closeHandler = (e) => {
                if (!menu.contains(e.target) && e.target !== anchorEl) {
                    menu.remove();
                    document.removeEventListener('click', closeHandler);
                }
            };
            setTimeout(() => document.addEventListener('click', closeHandler), 0);
        }

        /**
         * Export selected sessions * @param {'markdown'|'json'} format export format*/
        async exportConversations(format) {
            if (this.selectedIds.size === 0) return;

            // Currently only single session export is supported
            const convId = [...this.selectedIds][0];
            const conv = this.data.conversations[convId];
            if (!conv) {
                showToast(this.t('exportNoContent') || 'No conversation content found');
                return;
            }

            // Check if this is the current session
            const currentSessionId = this.siteAdapter.getSessionId();
            if (currentSessionId !== convId) {
                showToast(this.t('exportNeedOpenFirst') || 'Please open the conversation first');
                return;
            }

            try {
                showToast(this.t('exportLoading') || 'Loading conversation history...');

                // Load full history (scroll to top triggers loading)
                const scrollContainer = this.siteAdapter.getScrollContainer?.();
                if (scrollContainer) {
                    let prevHeight = 0;
                    let retries = 0;
                    const maxRetries = 50;

                    while (retries < maxRetries) {
                        scrollContainer.scrollTop = 0;
                        await new Promise((resolve) => setTimeout(resolve, 500));

                        const currentHeight = scrollContainer.scrollHeight;
                        if (currentHeight === prevHeight) {
                            retries++;
                            if (retries >= 3) break;
                        } else {
                            retries = 0;
                            prevHeight = currentHeight;
                        }
                    }
                }

                // Extract conversation content
                const messages = this.extractConversationMessages();
                if (messages.length === 0) {
                    showToast(this.t('exportNoContent') || 'No conversation content found');
                    return;
                }

                // Format and download
                let content, filename, mimeType;
                const safeTitle = (conv.title || 'conversation').replace(/[<>:"/\\|?*]/g, '_').substring(0, 50);

                if (format === 'clipboard') {
                    content = this.formatToMarkdown(conv, messages);
                    // Process blob images (also need to be converted to Base64 when copying)
                    if (content.includes('](blob:')) {
                        try {
                            showToast(this.t('exportProcessingImages') || 'Processing images...');
                            content = await this.processMarkdownImages(content);
                        } catch (e) {
                            console.error('Base64 image processing failed:', e);
                        }
                    }
                    await navigator.clipboard.writeText(content);
                    showToast(this.t('copySuccess') || 'Copied to clipboard');
                    return;
                } else if (format === 'markdown') {
                    content = this.formatToMarkdown(conv, messages);

                    // Handles Base64 image export (if setting is enabled, or blob images are detected)
                    if (this.settings.conversations?.exportImagesToBase64 || content.includes('](blob:')) {
                        try {
                            showToast(this.t('exportProcessingImages') || 'Processing images...');
                            content = await this.processMarkdownImages(content);
                        } catch (e) {
                            console.error('Base64 image processing failed:', e);
                            showToast(this.t('imageProcessingFailed'));
                        }
                    }

                    filename = `${safeTitle}.md`;
                    mimeType = 'text/markdown;charset=utf-8';
                } else if (format === 'json') {
                    content = this.formatToJSON(conv, messages);
                    filename = `${safeTitle}.json`;
                    mimeType = 'application/json;charset=utf-8';
                } else {
                    content = this.formatToTXT(conv, messages);
                    filename = `${safeTitle}.txt`;
                    mimeType = 'text/plain;charset=utf-8';
                }

                this.downloadFile(content, filename, mimeType);
                showToast(this.t('exportSuccess') || 'Export successful');
            } catch (error) {
                console.error('[ConversationManager] Export failed:', error);
                showToast(this.t('exportFailed') || 'Export failed');
            }
        }

        /**
         * Extract conversation messages from the current page         * @returns {Array<{role: 'user'|'assistant', content: string}>}
         */
        extractConversationMessages() {
            const messages = [];

            // Get configuration from siteAdapter
            const config = this.siteAdapter.getExportConfig?.();
            if (!config) {
                console.warn('[ConversationManager] Export config not available for this site');
                return messages;
            }

            const { userQuerySelector, assistantResponseSelector, useShadowDOM, extractUserText, extractAssistantContent } = config;
            const queryOpts = { all: true, shadow: useShadowDOM };

            // Solution: Extract user and AI messages separately
            const userMessages = DOMToolkit.query(userQuerySelector, queryOpts) || [];
            const aiMessages = DOMToolkit.query(assistantResponseSelector, queryOpts) || [];

            const maxLen = Math.max(userMessages.length, aiMessages.length);
            for (let i = 0; i < maxLen; i++) {
                if (userMessages[i]) {
                    // Use custom extraction function if available, otherwise use textContent
                    const userContent = extractUserText ? extractUserText(userMessages[i]) : userMessages[i].textContent?.trim() || '';
                    messages.push({ role: 'user', content: userContent });
                }
                if (aiMessages[i]) {
                    // Get the target element (if any) using a custom extraction function
                    let targetEl = aiMessages[i];
                    if (extractAssistantContent) {
                        targetEl = extractAssistantContent(aiMessages[i]) || aiMessages[i];
                    }
                    messages.push({
                        role: 'assistant',
                        content: this.htmlToMarkdown(targetEl) || targetEl.textContent?.trim() || '',
                    });
                }
            }

            return messages;
        }

        /**
         * HTML to Markdown * @param {HTMLElement} el         * @returns {string}
         */
        htmlToMarkdown(el) {
            if (!el) return '';

            const processNode = (node) => {
                if (node.nodeType === Node.TEXT_NODE) {
                    return node.textContent;
                }

                if (node.nodeType !== Node.ELEMENT_NODE) {
                    return '';
                }

                // ============================================================
                // 1. Prioritize processing of special tags: these tags do not require recursive processing of child nodes
                //    Or you need to completely customize how child nodes are handled
                // ============================================================

                // Process math formula blocks (extract LaTeX source code from data-math attribute)
                if (node.classList?.contains('math-block')) {
                    const latex = node.getAttribute('data-math');
                    if (latex) return `\n$$${latex}$$\n`;
                }

                // Handle inline math formulas
                if (node.classList?.contains('math-inline')) {
                    const latex = node.getAttribute('data-math');
                    if (latex) return `$${latex}$`;
                }

                const tag = node.tagName.toLowerCase();

                // Picture: Directly generate Markdown, no child nodes are needed
                if (tag === 'img') {
                    const alt = node.alt || node.getAttribute('alt') || 'Image';
                    const src = node.src || node.getAttribute('src') || '';
                    return `![${alt}](${src})`;
                }

                // Code block container (Gemini-specific): extract language and content manually, ignore internal structure (avoid outputting "Copy" button text)
                if (tag === 'code-block') {
                    const decoration = node.querySelector('.code-block-decoration');
                    const lang = decoration?.querySelector('span')?.textContent?.trim()?.toLowerCase() || '';
                    const codeEl = node.querySelector('pre code');
                    const text = codeEl?.textContent || node.querySelector('pre')?.textContent || '';
                    return `\n\`\`\`${lang}\n${text}\n\`\`\`\n`;
                }

                // Preformatted block: Manually extract the code content, ignoring the recursive results of child nodes (the pre in the code-block will be intercepted by the above logic, and independent pre is processed here)
                if (tag === 'pre') {
                    const code = node.querySelector('code');
                    // Try various ways to acquire the language
                    let lang = code?.className.match(/language-(\w+)/)?.[1] || '';

                    if (!lang) {
                        // Method 2: Traverse sibling elements upwards to find .code-block-decoration
                        let sibling = node.previousElementSibling;
                        while (sibling && !lang) {
                            if (sibling.classList?.contains('code-block-decoration')) {
                                lang = sibling.querySelector('span')?.textContent?.trim()?.toLowerCase() || '';
                                break;
                            }
                            sibling = sibling.previousElementSibling;
                        }
                    }

                    if (!lang) {
                        // Method 3: Find .code-block-decoration in the parent container
                        const parent = node.parentElement;
                        const decoration = parent?.querySelector('.code-block-decoration');
                        if (decoration) {
                            lang = decoration.querySelector('span')?.textContent?.trim()?.toLowerCase() || '';
                        }
                    }

                    const text = code?.textContent || node.textContent;
                    return `\n\`\`\`${lang}\n${text}\n\`\`\`\n`;
                }

                // Inline code: simple wrapping, ignoring child elements (usually no child elements, or highlighted span)
                if (tag === 'code') {
                    // If the parent element is pre, return an empty string (because the content has been pre processed and we are about to return the children splicing result)
                    // But here we intercept children before calculating them.
                    // Corrected logic: If the parent element is pre, the code node does not need to be output anymore (because the parent pre has already extracted its textContent)
                    if (node.parentElement?.tagName.toLowerCase() === 'pre') return '';
                    return `\`${node.textContent}\``;
                }

                // Table: Completely customizable child node processing logic
                if (tag === 'table') {
                    const rows = [];
                    const thead = node.querySelector('thead');
                    const tbody = node.querySelector('tbody');

                    // Helper function: Extract content from cells (handling Shadow DOM)
                    const getCellContent = (cell) => {
                        // If the cell has Shadow DOM, process it recursively
                        if (cell.shadowRoot) {
                            return Array.from(cell.shadowRoot.childNodes).map(processNode).join('').replace(/\n/g, ' ').trim();
                        }
                        // Try handling it with htmlToMarkdown
                        const md = this.htmlToMarkdown(cell);
                        if (md && md.trim()) {
                            return md.replace(/\n/g, ' ').trim();
                        }
                        // Fallback: use textContent
                        return cell.textContent?.trim() || '';
                    };

                    // Process header
                    if (thead) {
                        const headerRow = thead.querySelector('tr');
                        if (headerRow) {
                            const headers = Array.from(headerRow.querySelectorAll('td, th')).map(getCellContent);
                            if (headers.some((h) => h)) {
                                rows.push('| ' + headers.join(' | ') + ' |');
                                rows.push('| ' + headers.map(() => '---').join(' | ') + ' |');
                            }
                        }
                    }

                    // Process table body
                    if (tbody) {
                        const bodyRows = tbody.querySelectorAll('tr');
                        bodyRows.forEach((tr) => {
                            const cells = Array.from(tr.querySelectorAll('td, th')).map(getCellContent);
                            if (cells.some((c) => c)) {
                                rows.push('| ' + cells.join(' | ') + ' |');
                            }
                        });
                    }

                    // If there is no thead/tbody, directly traverse all tr
                    if (!thead && !tbody) {
                        const allRows = node.querySelectorAll('tr');
                        let isFirst = true;
                        allRows.forEach((tr) => {
                            const cells = Array.from(tr.querySelectorAll('td, th')).map(getCellContent);
                            if (cells.some((c) => c)) {
                                rows.push('| ' + cells.join(' | ') + ' |');
                                if (isFirst) {
                                    rows.push('| ' + cells.map(() => '---').join(' | ') + ' |');
                                    isFirst = false;
                                }
                            }
                        });
                    }

                    return rows.length > 0 ? '\n' + rows.join('\n') + '\n' : '';
                }

                // Gemini table container: handles the inner table directly, ignoring other possible decorative elements
                if (tag === 'table-block') {
                    const innerTable = node.querySelector('table');
                    if (innerTable) {
                        return processNode(innerTable);
                    }
                    // If the table is not found, it degrades to processing all child nodes.
                }

                // Gemini Business table container
                if (tag === 'ucs-markdown-table') {
                    const innerTable = node.querySelector('table');
                    if (innerTable) {
                        return processNode(innerTable);
                    }
                    // If the table is not found, it degrades to processing all child nodes.
                }

                // Table internal tags: Since table has manually processed thead/tbody/tr/td,
                // If these tags are traversed recursively (for example, table-block is not intercepted, or the table has a non-standard structure),
                // We should only return the child node content, or do nothing to avoid destroying the table structure.
                // For the time being, return the content of the child node.
                if (['thead', 'tbody', 'tr', 'td', 'th'].includes(tag)) {
                    // These are usually called by htmlToMarkdown(cell) in the table's processing logic.
                    // Here you only need to return the children splicing result (retain the internal format such as b/i)
                }

                // ============================================================
                // 2. Regular tags: recursively process child nodes and then wrap the format
                // ============================================================
                const children = Array.from(node.childNodes).map(processNode).join('');

                switch (tag) {
                    case 'h1':
                        return `\n# ${children}\n`;
                    case 'h2':
                        return `\n## ${children}\n`;
                    case 'h3':
                        return `\n### ${children}\n`;
                    case 'h4':
                        return `\n#### ${children}\n`;
                    case 'h5':
                        return `\n##### ${children}\n`;
                    case 'h6':
                        return `\n###### ${children}\n`;
                    case 'strong':
                    case 'b':
                        return `**${children}**`;
                    case 'em':
                    case 'i':
                        return `*${children}*`;
                    case 'a':
                        return `[${children}](${node.href || ''})`;
                    case 'img':
                        return `![${node.alt || 'image'}](${node.src || ''})`;
                    case 'li':
                        return `- ${children}\n`;
                    case 'p':
                        return `${children}\n\n`;
                    case 'br':
                        return '\n';
                    case 'ul':
                    case 'ol':
                        return `\n${children}`;
                    default:
                        // Handle custom elements with Shadow DOM (such as Gemini Business's ucs-* components)
                        if (node.shadowRoot) {
                            return Array.from(node.shadowRoot.childNodes).map(processNode).join('');
                        }
                        // For unmatched tags (such as div, span, table-block, etc.), the content is returned directly
                        return children;
                }
            };

            return processNode(el).trim();
        }

        /**
         * Formatted as Markdown*/
        formatToMarkdown(conv, messages) {
            const lines = [];
            const now = new Date().toLocaleString();
            const userLabel = this.t('exportUserLabel') || 'User';

            // metadata header
            lines.push('---');
            lines.push(`# 📤 ${this.t('exportMetaTitle') || 'Export Info'}`);
            lines.push(`- **${this.t('exportMetaConvTitle') || 'Conversation Title'}**: ${conv.title || 'Untitled'}`);
            lines.push(`- **${this.t('exportMetaTime') || 'Export Time'}**: ${now}`);
            lines.push(`- **${this.t('exportMetaSource') || 'Source'}**: ${this.siteAdapter.getName()}`);
            lines.push(`- **${this.t('exportMetaUrl') || 'URL'}**: ${window.location.href}`);
            lines.push('---');
            lines.push('');

            // Conversation content
            messages.forEach((msg) => {
                if (msg.role === 'user') {
                    lines.push(`## 🙋 ${userLabel}`);
                    lines.push('');
                    lines.push(msg.content);
                    lines.push('');
                    lines.push('---');
                    lines.push('');
                } else {
                    lines.push(`## 🤖 ${this.siteAdapter.getName()}`);
                    lines.push('');
                    lines.push(msg.content);
                    lines.push('');
                    lines.push('---');
                    lines.push('');
                }
            });

            return lines.join('\n');
        }

        /**
         * Format to JSON*/
        formatToJSON(conv, messages) {
            const data = {
                metadata: {
                    title: conv.title || 'Untitled',
                    id: conv.id,
                    url: window.location.href,
                    exportTime: new Date().toISOString(),
                    source: this.siteAdapter.getName(),
                },
                messages: messages.map((msg) => ({
                    role: msg.role,
                    content: msg.content,
                })),
            };
            return JSON.stringify(data, null, 2);
        }

        /**
         * Format to TXT (plain text)*/
        formatToTXT(conv, messages) {
            const lines = [];
            const now = new Date().toLocaleString();
            const userLabel = this.t('exportUserLabel') || 'User';

            // metadata
            lines.push(`${this.t('exportMetaConvTitle') || 'Conversation Title'}: ${conv.title || 'Untitled'}`);
            lines.push(`${this.t('exportMetaTime') || 'Export Time'}: ${now}`);
            lines.push(`${this.t('exportMetaSource') || 'Source'}: ${this.siteAdapter.getName()}`);
            lines.push(`${this.t('exportMetaUrl') || 'URL'}: ${window.location.href}`);
            lines.push('');
            lines.push('='.repeat(50));
            lines.push('');

            // Conversation content
            messages.forEach((msg) => {
                if (msg.role === 'user') {
                    lines.push(`[${userLabel}]`);
                } else {
                    lines.push(`[${this.siteAdapter.getName()}]`);
                }
                lines.push(msg.content);
                lines.push('');
                lines.push('-'.repeat(50));
                lines.push('');
            });

            return lines.join('\n');
        }

        /**
         * Process image links in Markdown and convert them to Base64 * @param {string} markdownContent         * @returns {Promise<string>}
         */
        async processMarkdownImages(markdownContent) {
            const imgRegex = /!\[(.*?)\]\((.*?)\)/g;
            const matches = [...markdownContent.matchAll(imgRegex)];

            if (matches.length === 0) return markdownContent;

            let newContent = markdownContent;

            // Use parallel processing to speed up
            const processingPromises = matches.map(async (match) => {
                const [fullMatch, alt, url] = match;

                // Skip images that are already Base64
                if (url.startsWith('data:image')) return { fullMatch, base64: null };

                const isBlob = url.startsWith('blob:');

                // If it is not a blob and Base64 export is not enabled, skip
                if (!isBlob && !this.settings.conversations?.exportImagesToBase64) {
                    return { fullMatch, base64: null };
                }

                try {
                    let blob;
                    if (isBlob) {
                        // Blob URL: Find the loaded image from the DOM and use canvas to extract the data
                        const imgEl = document.querySelector(`img[src="${url}"]`);
                        if (!imgEl || !imgEl.complete || imgEl.naturalWidth === 0) {
                            console.warn(`Image not found or not loaded: ${url}`);
                            return { fullMatch, base64: null };
                        }
                        const canvas = document.createElement('canvas');
                        canvas.width = imgEl.naturalWidth;
                        canvas.height = imgEl.naturalHeight;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(imgEl, 0, 0);
                        const base64 = canvas.toDataURL('image/png');
                        return { fullMatch, base64, alt };
                    } else {
                        // Remote URL: Use GM_xmlhttpRequest to obtain images across domains
                        const response = await new Promise((resolve, reject) => {
                            GM_xmlhttpRequest({
                                method: 'GET',
                                url: url,
                                responseType: 'blob',
                                onload: (res) => {
                                    if (res.status === 200) resolve(res.response);
                                    else reject(new Error(`HTTP ${res.status}`));
                                },
                                onerror: (err) => reject(err),
                            });
                        });
                        blob = response;
                    }

                    // Blob to Base64
                    const base64 = await new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(reader.result);
                        reader.readAsDataURL(blob);
                    });

                    return { fullMatch, base64, alt };
                } catch (error) {
                    // console.warn(`Failed to convert image ${url}:`, error);
                    return { fullMatch, base64: null };
                }
            });

            const results = await Promise.all(processingPromises);

            // Replace content
            results.forEach(({ fullMatch, base64, alt }) => {
                if (base64) {
                    // Use split/join to replace all identical matches (handle multiple references to the same image)
                    newContent = newContent.split(fullMatch).join(`![${alt}](${base64})`);
                }
            });

            return newContent;
        }

        /**
         * Download file*/
        downloadFile(content, filename, mimeType) {
            const blob = new Blob([content], { type: mimeType });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }

        /**
         * Create label * @param {string} name tag name * @param {string} color label color*/
        createTag(name, color) {
            if (!this.data.tags) this.data.tags = [];

            // Check duplicate
            const exists = this.data.tags.some((t) => t.name.toLowerCase() === name.toLowerCase());
            if (exists) {
                showToast(this.t('conversationsTagExists') || 'Tag name already exists');
                return null;
            }

            const tag = {
                id: 'tag_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
                name,
                color,
            };
            this.data.tags.push(tag);
            this.saveData();
            return tag;
        }

        /**
         * Update label * @param {string} tagId tag ID * @param {string} name tag name * @param {string} color label color*/
        updateTag(tagId, name, color) {
            if (!this.data.tags) return null;

            // Check duplicate (exclude self)
            const exists = this.data.tags.some((t) => t.id !== tagId && t.name.toLowerCase() === name.toLowerCase());
            if (exists) {
                showToast(this.t('conversationsTagExists') || 'Tag name already exists');
                return null;
            }

            const tag = this.data.tags.find((t) => t.id === tagId);
            if (tag) {
                tag.name = name;
                tag.color = color;
                this.saveData();
            }
            return tag;
        }

        /**
         * Delete tag         * @param {string} tagId tag ID         */
        deleteTag(tagId) {
            if (!this.data.tags) return;
            // 1. Delete label definition
            this.data.tags = this.data.tags.filter((t) => t.id !== tagId);

            // 2. Remove the tag reference from all sessions
            Object.values(this.data.conversations).forEach((conv) => {
                if (conv.tagIds) {
                    conv.tagIds = conv.tagIds.filter((id) => id !== tagId);
                    if (conv.tagIds.length === 0) delete conv.tagIds;
                }
            });

            this.saveData();
        }

        /**
         * Set session tag * @param {string} convId session ID * @param {Array<string>} tagIds tag ID array*/
        setConversationTags(convId, tagIds) {
            if (this.data.conversations[convId]) {
                if (tagIds && tagIds.length > 0) {
                    this.data.conversations[convId].tagIds = tagIds;
                } else {
                    delete this.data.conversations[convId].tagIds;
                }
                this.saveData();
            }
        }

        /**
         * Shows the Move to Folder dialog box*/
        showMoveToFolderDialog(conv) {
            const overlay = createElement('div', { className: 'conversations-dialog-overlay' });

            const dialog = createElement('div', { className: 'conversations-dialog' });
            dialog.appendChild(createElement('div', { className: 'conversations-dialog-title' }, this.t('conversationsMoveTo') || 'Move to...'));

            // Search box + New folder button
            const searchRow = createElement('div', {
                style: 'display: flex; gap: 8px; margin-bottom: 8px; align-items: center;',
            });
            const searchInput = createElement('input', {
                type: 'text',
                className: 'conversations-dialog-search',
                placeholder: 'Search folders...',
                style: 'flex: 1; padding: 8px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 4px; box-sizing: border-box; font-size: 13px;',
            });
            const addFolderBtn = createElement('button', {
                className: 'conversations-dialog-add-folder-btn',
                title: this.t('conversationsAddFolder') || 'New Folder',
                style: 'width: 36px; height: 36px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 4px; background: var(--gh-bg, white); cursor: pointer; display: flex; align-items: center; justify-content: center;',
            });
            const addSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            addSvg.setAttribute('viewBox', '0 0 24 24');
            addSvg.setAttribute('fill', 'var(--gh-text-secondary, #6b7280)');
            addSvg.setAttribute('width', '18');
            addSvg.setAttribute('height', '18');
            const addPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            addPath.setAttribute('d', 'M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-1 8h-3v3h-2v-3h-3v-2h3V9h2v3h3v2z');
            addSvg.appendChild(addPath);
            addFolderBtn.appendChild(addSvg);
            addFolderBtn.addEventListener('click', () => {
                overlay.remove();
                this.showCreateFolderDialog();
            });
            searchRow.appendChild(searchInput);
            searchRow.appendChild(addFolderBtn);
            dialog.appendChild(searchRow);

            // folder list
            const list = createElement('div', { className: 'conversations-folder-select-list' });

            // render list function
            const renderList = (filter = '') => {
                clearElement(list);
                this.data.folders.forEach((folder) => {
                    // Exclude the current folder
                    if (folder.id === conv.folderId) return;

                    const folderName = folder.name.replace(folder.icon, '').trim();
                    if (filter && !folderName.toLowerCase().includes(filter.toLowerCase())) return;

                    const item = createElement(
                        'div',
                        {
                            className: 'conversations-folder-select-item',
                            'data-folder-id': folder.id,
                        },
                        `${folder.icon} ${folderName}`,
                    );
                    item.addEventListener('click', () => {
                        // mobile session
                        this.data.conversations[conv.id].folderId = folder.id;
                        this.data.conversations[conv.id].updatedAt = Date.now();
                        this.saveData();
                        this.createUI();
                        overlay.remove();
                        showToast((this.t('conversationsMoved') || 'Moved to') + ` ${folder.name}`);
                    });
                    list.appendChild(item);
                });
            };

            // initial rendering
            renderList();

            // Search events
            searchInput.addEventListener('input', (e) => {
                renderList(e.target.value);
            });

            dialog.appendChild(list);

            // Cancel button
            const btns = createElement('div', { className: 'conversations-dialog-buttons' });
            const cancelBtn = createElement('button', { className: 'conversations-dialog-btn cancel' }, this.t('cancel') || 'Cancel');
            cancelBtn.addEventListener('click', () => overlay.remove());
            btns.appendChild(cancelBtn);
            dialog.appendChild(btns);

            overlay.appendChild(dialog);
            document.body.appendChild(overlay);
            searchInput.focus();
        }

        /**
         * Format time display*/
        formatTime(timestamp) {
            if (!timestamp) return '';
            const date = new Date(timestamp);
            const now = new Date();
            const diff = now - date;

            if (diff < 60000) return this.t('justNow') || 'Just now';
            if (diff < 3600000) return Math.floor(diff / 60000) + (this.t('minutesAgo') || 'm ago');
            if (diff < 86400000) return Math.floor(diff / 3600000) + (this.t('hoursAgo') || 'h ago');
            if (diff < 604800000) return Math.floor(diff / 86400000) + (this.t('daysAgo') || 'd ago');

            return date.toLocaleDateString();
        }

        /**
         * Show folder operation menu*/
        showFolderMenu(folder, anchorEl) {
            // Remove existing menu
            document.querySelectorAll('.conversations-folder-menu').forEach((m) => m.remove());

            const menu = createElement('div', { className: 'conversations-folder-menu' });

            const renameBtn = createElement('button', {}, this.t('conversationsRename') || 'Rename');
            renameBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                menu.remove();
                this.showRenameFolderDialog(folder);
            });

            const deleteBtn = createElement('button', { style: 'color: #ef4444;' }, this.t('conversationsDelete') || 'Delete');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                menu.remove();
                this.confirmDeleteFolder(folder);
            });

            menu.appendChild(renameBtn);
            menu.appendChild(deleteBtn);

            // Locate menu
            const rect = anchorEl.getBoundingClientRect();
            menu.style.position = 'fixed';
            menu.style.top = `${rect.bottom + 4}px`;
            menu.style.left = `${rect.left}px`;

            document.body.appendChild(menu);

            // Click outside to close
            const closeMenu = (e) => {
                if (!menu.contains(e.target)) {
                    menu.remove();
                    document.removeEventListener('click', closeMenu);
                }
            };
            setTimeout(() => document.addEventListener('click', closeMenu), 0);
        }

        /**
         * Show new folder dialog*/
        showCreateFolderDialog() {
            this.showFolderDialog({
                title: this.t('conversationsAddFolder') || 'New Folder',
                icon: '📁',
                name: '',
                onConfirm: (name, icon) => {
                    if (name.trim()) {
                        this.createFolder(name.trim(), icon);
                        this.createUI(); // Refresh UI
                        showToast(this.t('conversationsFolderCreated') || 'Folder created');
                    }
                },
            });
        }

        /**
         * Show the rename folder dialog box         */
        showRenameFolderDialog(folder) {
            const currentName = folder.name.replace(folder.icon, '').trim();
            this.showFolderDialog({
                title: this.t('conversationsRename') || 'Rename',
                icon: folder.icon,
                name: currentName,
                onConfirm: (name, icon) => {
                    if (name.trim()) {
                        this.renameFolder(folder.id, name.trim(), icon);
                        this.createUI(); // Refresh UI
                        showToast(this.t('conversationsFolderRenamed') || 'Folder renamed');
                    }
                },
            });
        }

        /**
         * Confirm deletion of folder*/
        confirmDeleteFolder(folder) {
            this.showConfirmDialog(this.t('conversationsDelete') || 'Delete', this.t('conversationsDeleteConfirm') || `Are you sure you want to delete folder "${folder.name}"? Conversations inside will be moved to Inbox.`, () => {
                if (this.deleteFolder(folder.id)) {
                    this.createUI(); // Refresh UI
                    showToast(this.t('conversationsFolderDeleted') || 'Folder deleted');
                }
            });
        }

        /**
         * Common folder dialog (new/rename reuse)         */
        showFolderDialog({ title, icon, name, onConfirm }) {
            const overlay = createElement('div', { className: 'conversations-dialog-overlay' });
            const dialog = createElement('div', { className: 'conversations-dialog' });

            // Title
            dialog.appendChild(createElement('div', { className: 'conversations-dialog-title' }, title));

            // Emoji selector
            const emojiSection = createElement('div', { className: 'conversations-dialog-section' });
            emojiSection.appendChild(createElement('label', {}, this.t('conversationsIcon') || 'Icon'));
            const emojiPicker = this.createEmojiPicker(icon);
            emojiSection.appendChild(emojiPicker);
            dialog.appendChild(emojiSection);

            // Name input
            const nameSection = createElement('div', { className: 'conversations-dialog-section' });
            nameSection.appendChild(createElement('label', {}, this.t('conversationsFolderName') || 'Name'));
            const nameInput = createElement('input', {
                type: 'text',
                className: 'conversations-dialog-input',
                value: name,
                placeholder: this.t('conversationsFolderNamePlaceholder') || 'Enter folder name',
            });
            nameSection.appendChild(nameInput);
            dialog.appendChild(nameSection);

            // button
            const buttons = createElement('div', { className: 'conversations-dialog-buttons' });
            const cancelBtn = createElement('button', { className: 'conversations-dialog-btn cancel' }, this.t('cancel') || 'Cancel');
            const confirmBtn = createElement('button', { className: 'conversations-dialog-btn confirm' }, this.t('confirm') || 'Confirm');

            cancelBtn.addEventListener('click', () => overlay.remove());
            confirmBtn.addEventListener('click', () => {
                const customInput = emojiPicker.querySelector('input');
                const selectedIcon = customInput ? customInput.value : emojiPicker.querySelector('.selected')?.textContent || icon;
                onConfirm(nameInput.value, selectedIcon);
                overlay.remove();
            });

            buttons.appendChild(cancelBtn);
            buttons.appendChild(confirmBtn);
            dialog.appendChild(buttons);

            overlay.appendChild(dialog);
            document.body.appendChild(overlay);

            // Focus input box
            nameInput.focus();

            // Click the mask to close (intelligent behavior: save if there is input, close if there is no input)
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    const name = nameInput.value.trim();
                    // Here we reuse the logic of confirmBtn, because confirmBtn only calls onConfirm
                    // But we need to judge whether it is effective.
                    // User's request: input->New/Edit; no input->Close
                    if (name) {
                        confirmBtn.click();
                    } else {
                        overlay.remove();
                    }
                }
            });

            // ESC to close, Enter to confirm
            overlay.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') overlay.remove();
                if (e.key === 'Enter') confirmBtn.click();
            });
        }

        /**
         * Create an Emoji picker (enhanced version)*/
        createEmojiPicker(selectedEmoji = '📁') {
            const container = createElement('div', {
                className: 'conversations-emoji-picker',
                style: 'display: flex; flex-direction: column; gap: 8px;',
            });

            // 1. Custom input area
            const customRow = createElement('div', {
                className: 'conversations-emoji-custom-row',
                style: 'display: flex; align-items: center; gap: 8px; padding: 4px; background: var(--gh-bg-secondary, #f9fafb); border-radius: 4px; border: 1px solid var(--gh-border, #e5e7eb);',
            });

            const customLabel = createElement('span', { style: 'font-size: 12px; color: var(--gh-text-secondary, #6b7280); flex-shrink: 0;' }, this.t('conversationsCustomIcon') || 'Custom Icon');

            const customInput = createElement('input', {
                type: 'text',
                className: 'conversations-emoji-custom-input',
                value: selectedEmoji,
                maxLength: 4, // slightly wider length
                placeholder: '☺',
                style: 'width: 60px; text-align: center; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 4px; padding: 2px; font-size: 16px; background: var(--gh-input-bg, #ffffff); color: var(--gh-text, #1f2937);',
            });

            customRow.appendChild(customLabel);
            customRow.appendChild(customInput);
            container.appendChild(customRow);

            // 2. Default list area
            const listContainer = createElement('div', {
                className: 'conversations-emoji-list',
                style: 'display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px; max-height: 120px; overflow-y: auto; padding: 2px; scrollbar-width: none; -ms-overflow-style: none;',
            });
            // Hide scrollbar style
            const hideScrollStyle = document.createElement('style');
            hideScrollStyle.textContent = `.conversations-emoji-list::-webkit-scrollbar { display: none; }`;
            listContainer.appendChild(hideScrollStyle);

            // Expanded library of preset Emojis (64)
            const presetEmojis = [
                // 📂 Basic folder
                '📁',
                '📂',
                '📥',
                '🗂️',
                '📊',
                '📈',
                '📉',
                '📋',
                // 💼 Office/Work
                '💼',
                '📅',
                '📌',
                '📎',
                '📝',
                '✒️',
                '🔍',
                '💡',
                // 💻 Programming/Technology
                '💻',
                '⌨️',
                '🖥️',
                '🖱️',
                '🐛',
                '🔧',
                '🔨',
                '⚙️',
                // 🤖 AI/Robot
                '🤖',
                '👾',
                '🧠',
                '⚡',
                '🔥',
                '✨',
                '🎓',
                '📚',
                // 🎨Creativity/Art
                '🎨',
                '🎭',
                '🎬',
                '🎹',
                '🎵',
                '📷',
                '🖌️',
                '🖍️',
                // 🏠 Life/daily life
                '🏠',
                '🛒',
                '✈️',
                '🎮',
                '⚽',
                '🍔',
                '☕',
                '❤️',
                // 🌈 Color/Marking
                '🔴',
                '🟠',
                '🟡',
                '🟢',
                '🔵',
                '🟣',
                '⚫',
                '⚪',
                // ⭐ Others
                '⭐',
                '🌟',
                '🎉',
                '🔒',
                '🔑',
                '🚫',
                '✅',
                '❓',
            ];

            // Check status management
            let currentSelectedBtn = null;

            presetEmojis.forEach((emoji) => {
                const btn = createElement(
                    'button',
                    {
                        className: 'conversations-emoji-btn' + (emoji === selectedEmoji ? ' selected' : ''),
                        style: 'width: 24px; height: 24px; padding: 0; display: flex; align-items: center; justify-content: center; border: none; background: transparent; cursor: pointer; border-radius: 4px; font-size: 16px;',
                    },
                    emoji,
                );

                if (emoji === selectedEmoji) currentSelectedBtn = btn;

                btn.addEventListener('click', (e) => {
                    e.preventDefault(); // Prevent unexpected behavior such as triggering form submissions

                    // Update button selected state
                    if (currentSelectedBtn) {
                        currentSelectedBtn.classList.remove('selected');
                        currentSelectedBtn.style.backgroundColor = 'transparent';
                    }
                    btn.classList.add('selected');
                    btn.style.backgroundColor = '#dbeafe'; // Light blue background indicates selection
                    currentSelectedBtn = btn;

                    // Synchronize to custom input box
                    customInput.value = emoji;
                    // Marked as manually selected by the user (through class, the value of the input box will be used first when obtaining the value externally)
                    customInput.classList.add('selected');
                });

                // Hover effect
                btn.onmouseenter = () => {
                    if (!btn.classList.contains('selected')) btn.style.backgroundColor = 'var(--gh-hover, #f3f4f6)';
                };
                btn.onmouseleave = () => {
                    if (!btn.classList.contains('selected')) btn.style.backgroundColor = 'transparent';
                };

                listContainer.appendChild(btn);
            });

            container.appendChild(listContainer);

            // Custom input monitoring
            customInput.addEventListener('input', (e) => {
                let val = e.target.value;

                // Simple Emoji verification: using the Unicode attribute \p{Extended_Pictographic}
                const emojiRegex = /[^\p{Extended_Pictographic}\u200d\ufe0f]/gu;
                if (val && emojiRegex.test(val)) {
                    val = val.replace(emojiRegex, '');
                    e.target.value = val;
                }

                // Clear button selected state since it is now custom
                if (currentSelectedBtn) {
                    currentSelectedBtn.classList.remove('selected');
                    currentSelectedBtn.style.backgroundColor = 'transparent';
                    currentSelectedBtn = null;
                }

                // Try reverse matching: if the input content happens to be in the preset, highlight that button
                const matchBtn = Array.from(listContainer.children).find((b) => b.textContent === val);
                if (matchBtn) {
                    matchBtn.classList.add('selected');
                    matchBtn.style.backgroundColor = '#dbeafe';
                    currentSelectedBtn = matchBtn;
                }

                // Add a tag class to input
                customInput.classList.add('selected');
            });

            // Initial highlight color
            if (currentSelectedBtn) {
                currentSelectedBtn.style.backgroundColor = '#dbeafe';
            }

            return container;
        }

        /**
         * Set activation status * Refresh all folder counts and expanded folders on activation*/
        setActive(active) {
            const wasActive = this.isActive;
            this.isActive = active;

            // Refresh all folder counts and expanded folders when changing from inactive to active
            if (!wasActive && active) {
                this.refreshAllFolderCounts();
            }
        }

        /**
         * Refresh all folder counts and expanded folder session list         */
        refreshAllFolderCounts() {
            if (!this.data || !this.data.folders) return;

            this.data.folders.forEach((folder) => {
                this.updateFolderCount(folder.id);
            });
        }

        /**
         * Refresh session list         */
        refresh() {
            this.loadData();
            this.createUI();
        }

        /**
         * Process search input * @param {string} query search keyword*/
        handleSearch(query) {
            this.searchQuery = query;
            if (!query && (!this.filterTagIds || this.filterTagIds.size === 0) && !this.filterPinned) {
                // Reset when clearing search (no keywords, no tag filter, no top filter)
                this.searchResult = null;
                this.refreshAfterSearch();
                return;
            }

            // Perform a search
            this.searchResult = this.performSearch(query);
            this.refreshAfterSearch();
        }

        /**
         * Execute search * @param {string} query search keyword * @returns {{ folderMatches: Set, conversationMatches: Set, conversationFolderMap: Map, totalCount: number }}         */
        performSearch(query) {
            const lowerQuery = query.toLowerCase();
            const folderMatches = new Set(); // Direct matching folder ID
            const conversationMatches = new Set(); // Matching session ID
            const conversationFolderMap = new Map(); // Session ID -> Owning folder ID (used to expand the parent)

            // Get the current CID (valid only for Gemini Business)
            const currentCid = this.siteAdapter.getCurrentCid ? this.siteAdapter.getCurrentCid() : null;

            // 1. Traverse folders and match names
            if (this.data && this.data.folders && lowerQuery) {
                this.data.folders.forEach((folder) => {
                    if (folder.name.toLowerCase().includes(lowerQuery)) {
                        folderMatches.add(folder.id);
                    }
                });
            }

            // 2. Traverse conversations and match titles (filtered by CID)
            if (this.data && this.data.conversations) {
                Object.values(this.data.conversations).forEach((conv) => {
                    // Filter by CID first
                    if (!this.matchesCid(conv, currentCid)) return;

                    // Logical integration: keyword AND label AND pin
                    const matchQuery = !lowerQuery || (conv.title && conv.title.toLowerCase().includes(lowerQuery));
                    const matchTags = !this.filterTagIds || this.filterTagIds.size === 0 || (conv.tagIds && conv.tagIds.some((id) => this.filterTagIds.has(id)));
                    const matchPinned = !this.filterPinned || conv.pinned;

                    if (matchQuery && matchTags && matchPinned) {
                        conversationMatches.add(conv.id);
                        conversationFolderMap.set(conv.id, conv.folderId);
                    }
                });
            }

            return {
                folderMatches,
                conversationMatches,
                conversationFolderMap,
                totalCount: folderMatches.size + conversationMatches.size,
            };
        }

        /**
         * Refresh UI after search (does not rebuild the entire panel, only updates the list and results bar)*/
        refreshAfterSearch() {
            // Update results bar
            const resultBar = document.getElementById('conversations-result-bar');
            if (resultBar) {
                if (this.searchResult) {
                    resultBar.textContent = `${this.searchResult.totalCount} ${this.t('conversationsSearchResult') || 'result(s)'}`;
                    resultBar.classList.add('visible');
                } else {
                    resultBar.textContent = '';
                    resultBar.classList.remove('visible');
                }
            }

            // Rebuild folder list (with search filter)
            const container = this.container?.querySelector('.conversations-content');
            const oldFolderList = container?.querySelector('.conversations-folder-list');
            if (container && oldFolderList) {
                const newFolderList = this.createFolderListUI();
                container.replaceChild(newFolderList, oldFolderList);
            }
        }

        /**
         * Keywords in highlighted text * @param {string} text original text * @param {string} query Search keywords * @returns {DocumentFragment} Highlighted document fragment*/
        highlightText(text, query) {
            const fragment = document.createDocumentFragment();
            if (!query) {
                fragment.appendChild(document.createTextNode(text));
                return fragment;
            }

            try {
                const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const regex = new RegExp(`(${escapedQuery})`, 'gi');
                const parts = text.split(regex);

                parts.forEach((part) => {
                    if (part.toLowerCase() === query.toLowerCase()) {
                        const mark = document.createElement('mark');
                        mark.textContent = part;
                        mark.style.backgroundColor = 'rgba(255, 235, 59, 0.5)';
                        mark.style.color = 'inherit';
                        mark.style.padding = '0 2px';
                        mark.style.borderRadius = '2px';
                        fragment.appendChild(mark);
                    } else {
                        fragment.appendChild(document.createTextNode(part));
                    }
                });
            } catch (e) {
                fragment.appendChild(document.createTextNode(text));
            }
            return fragment;
        }

        /**
         * Display the tag management dialog box*/
        showTagManagerDialog(conv = null) {
            const overlay = createElement('div', { className: 'conversations-dialog-overlay' });
            const dialog = createElement('div', { className: 'conversations-dialog conversations-dialog-tag-manager' });

            // Title
            // Title bar (including close button)
            const titleRow = createElement('div', {
                className: 'conversations-dialog-title',
                style: 'display:flex; justify-content:space-between; align-items:center;',
            });
            titleRow.textContent = this.t('conversationsManageTags') || 'Manage Tags';

            const closeIcon = createElement(
                'span',
                {
                    className: 'conversations-close-icon',
                    style: 'cursor:pointer; padding:4px; font-size:20px; color:#9ca3af; line-height:1; width:24px; height:24px; display:flex; align-items:center; justify-content:center; border-radius:4px;',
                    title: this.t('close') || 'Close',
                },
                '×',
            );
            closeIcon.addEventListener('click', () => overlay.remove());
            closeIcon.addEventListener('mouseenter', () => (closeIcon.style.backgroundColor = 'var(--gh-hover, #f3f4f6)'));
            closeIcon.addEventListener('mouseleave', () => (closeIcon.style.backgroundColor = 'transparent'));

            titleRow.appendChild(closeIcon);
            dialog.appendChild(titleRow);

            const content = createElement('div', { className: 'conversations-dialog-content' });

            // Tag list container (hide scrollbar)
            const listContainer = createElement('div', {
                className: 'conversations-tag-manager-list',
                style: 'scrollbar-width: none; -ms-overflow-style: none;', // Firefox, IE
            });
            // Inject styles that hide scrollbar (Chrome/Safari)
            const hideScrollStyle = document.createElement('style');
            hideScrollStyle.textContent = `.conversations-tag-manager-list::-webkit-scrollbar { display: none; }`;
            listContainer.appendChild(hideScrollStyle);

            const renderList = () => {
                clearElement(listContainer);
                if (!this.data.tags || this.data.tags.length === 0) {
                    listContainer.appendChild(createElement('div', { className: 'conversations-empty' }, this.t('conversationsNoTags') || 'No Tags'));
                    return;
                }

                this.data.tags.forEach((tag) => {
                    const item = createElement('div', { className: 'conversations-tag-manager-item' });

                    // Left: checkbox (if there is session context) + preview
                    const left = createElement('div', { style: 'display:flex; align-items:center; gap:8px;' });

                    let checkbox = null;
                    if (conv) {
                        checkbox = createElement('input', { type: 'checkbox' });
                        checkbox.checked = conv.tagIds && conv.tagIds.includes(tag.id);
                        checkbox.addEventListener('change', () => {
                            let newTags = conv.tagIds || [];
                            if (checkbox.checked) {
                                if (!newTags.includes(tag.id)) newTags.push(tag.id);
                            } else {
                                newTags = newTags.filter((id) => id !== tag.id);
                            }
                            this.setConversationTags(conv.id, newTags);
                            this.saveData();
                            const list = this.container.querySelector(`.conversations-list[data-folder-id="${conv.folderId}"]`);
                            if (list) this.renderConversationList(conv.folderId, list);
                        });
                        checkbox.addEventListener('click', (e) => e.stopPropagation()); // Prevent clicks on checkboxes from triggering row clicks
                        left.appendChild(checkbox);
                    }

                    const preview = createElement(
                        'span',
                        {
                            className: 'conversations-tag-preview',
                            style: `background-color: ${tag.color}`,
                        },
                        tag.name,
                    );
                    left.appendChild(preview);
                    item.appendChild(left);

                    // Right: Edit/Delete button
                    const actions = createElement('div', { className: 'conversations-tag-actions' });

                    // Simplified editing logic: click to fill in the bottom input box, inline editing is not implemented yet
                    const editBtn = createElement(
                        'button',
                        {
                            className: 'conversations-tag-btn edit',
                            title: this.t('edit'),
                        },
                        '✎',
                    );
                    editBtn.addEventListener('click', (e) => {
                        e.stopPropagation(); // Prevent trigger row clicks
                        nameInput.value = tag.name;
                        updateColorSelection(tag.color);
                        editingId = tag.id;
                        addBtn.textContent = this.t('conversationsUpdateTag') || 'Update Tag';
                    });
                    actions.appendChild(editBtn);

                    const delBtn = createElement(
                        'button',
                        {
                            className: 'conversations-tag-btn delete',
                            title: this.t('delete'),
                        },
                        '×',
                    );
                    delBtn.addEventListener('click', (e) => {
                        e.stopPropagation(); // Prevent trigger row clicks
                        if (confirm(this.t('confirmDelete') || 'Delete this prompt?')) {
                            this.deleteTag(tag.id);
                            renderList();
                            // Refresh the list of all visible sessions
                            this.container.querySelectorAll('.conversations-list').forEach((list) => {
                                const fid = list.dataset.folderId;
                                if (fid) this.renderConversationList(fid, list);
                            });
                        }
                    });
                    actions.appendChild(delBtn);

                    item.appendChild(actions);

                    // Click to toggle checkbox for entire row (only when there is session context)
                    if (conv && checkbox) {
                        item.style.cursor = 'pointer';
                        item.addEventListener('click', () => {
                            checkbox.checked = !checkbox.checked;
                            checkbox.dispatchEvent(new Event('change')); // Trigger change event to update data
                        });
                    }

                    listContainer.appendChild(item);
                });
            };

            content.appendChild(listContainer);

            // Create new/edit area
            const formSection = createElement('div', {
                className: 'conversations-dialog-section',
                style: 'border-top:1px solid #eee; padding-top:10px;',
            });

            let editingId = null;

            const nameInput = createElement('input', {
                type: 'text',
                className: 'conversations-dialog-input',
                placeholder: this.t('conversationsTagName') || 'Tag Name',
                style: 'flex:1; margin-bottom: 8px;',
            });
            // Enter Submit
            nameInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') addBtn.click();
            });
            formSection.appendChild(nameInput);

            const colorPicker = createElement('div', { className: 'conversations-color-picker' });
            let selectedColor = TAG_COLORS[0];

            // 1. Render 30-color preset mesh
            const updateColorSelection = (color, source = 'click') => {
                if (!color.startsWith('#')) color = '#' + color;
                selectedColor = color;

                // Update Hex input box
                if (source !== 'input') {
                    hexInput.value = color;
                    hexInput.style.borderColor = '#ddd'; // Reset error state
                }

                // Update selected status
                // Check if it is in the preset
                const presetMatch = Array.from(colorPicker.children).find((c) => c.dataset.color && c.dataset.color.toLowerCase() === color.toLowerCase());

                Array.from(colorPicker.children).forEach((c) => c.classList.remove('selected'));

                if (presetMatch) {
                    presetMatch.classList.add('selected');
                    // Reset custom button
                    customBtnInner.style.background = 'conic-gradient(from 180deg, red, yellow, lime, aqua, blue, magenta, red)';
                    customBtn.classList.remove('active-custom');
                } else {
                    // Custom color selected
                    customBtnInner.style.background = color;
                    customBtn.classList.add('active-custom');
                }
            };

            TAG_COLORS.forEach((color) => {
                const colorItem = createElement('div', {
                    className: 'conversations-color-item',
                    style: `background-color: ${color}`,
                    'data-color': color,
                });
                if (color === selectedColor) colorItem.classList.add('selected');
                colorItem.addEventListener('click', () => updateColorSelection(color));
                colorPicker.appendChild(colorItem);
            });
            formSection.appendChild(colorPicker);

            // 2. Custom color row (rainbow button + Hex input box)
            const customRow = createElement('div', {
                style: 'display: flex; align-items: center; gap: 12px; margin-top: 12px; padding: 0 4px;',
            });

            // rainbow button container
            const customBtn = createElement('div', {
                className: 'conversations-color-item custom-btn-wrapper',
                title: 'Custom Color',
                style: 'position: relative; cursor: pointer; border: 2px solid transparent; width: 32px; height: 32px; border-radius: 50%; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);',
            });
            // Select style CSS (control border through class)
            const customBtnStyle = document.createElement('style');
            customBtnStyle.textContent = `
                .active-custom { border-color: #666 !important; transform: scale(1.1); }
            `;
            customRow.appendChild(customBtnStyle);

            const customBtnInner = createElement('div', {
                style: 'width: 100%; height: 100%; background: conic-gradient(from 180deg, red, yellow, lime, aqua, blue, magenta, red);',
            });

            const nativePicker = createElement('input', {
                type: 'color',
                style: 'position: absolute; left: -50%; top: -50%; width: 200%; height: 200%; opacity: 0; cursor: pointer;',
            });
            nativePicker.addEventListener('input', (e) => updateColorSelection(e.target.value, 'picker'));

            customBtn.appendChild(customBtnInner);
            customBtn.appendChild(nativePicker);
            customRow.appendChild(customBtn);

            // Hex input area
            const hexWrapper = createElement('div', {
                style: 'display: flex; align-items: center; gap: 8px; flex: 1;',
            });
            hexWrapper.appendChild(createElement('span', { style: 'font-size: 13px; color: #666;' }, 'HEX:'));

            const hexInput = createElement('input', {
                type: 'text',
                className: 'conversations-dialog-input',
                value: selectedColor,
                placeholder: '#RRGGBB',
                style: 'flex: 1; font-family: monospace; text-transform: uppercase;',
            });

            hexInput.addEventListener('input', (e) => {
                const val = e.target.value;
                // Regular check: # followed by 3 or 6 hexadecimal characters
                const hexRegex = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
                if (hexRegex.test(val)) {
                    hexInput.style.borderColor = '#ddd'; // Valid
                    // Complete digits 3 to 6
                    let expandVal = val;
                    if (val.length === 4) {
                        expandVal = '#' + val[1] + val[1] + val[2] + val[2] + val[3] + val[3];
                    }
                    updateColorSelection(expandVal, 'input');
                } else {
                    hexInput.style.borderColor = '#ef4444'; // Invalid
                }
            });

            // Restore if invalid when losing focus
            hexInput.addEventListener('blur', () => {
                if (hexInput.style.borderColor === 'rgb(239, 68, 68)' || hexInput.style.borderColor === '#ef4444') {
                    hexInput.value = selectedColor;
                    hexInput.style.borderColor = '#ddd';
                }
            });

            hexWrapper.appendChild(hexInput);
            customRow.appendChild(hexWrapper);

            formSection.appendChild(customRow);

            // Initialize color selection state
            updateColorSelection(selectedColor, 'init');

            const addBtn = createElement(
                'button',
                {
                    className: 'conversations-dialog-btn confirm',
                    style: 'width:100%; margin-top:8px;',
                },
                this.t('conversationsNewTag') || 'New Tag',
            );

            addBtn.addEventListener('click', () => {
                const name = nameInput.value.trim();
                if (!name) return;

                let result;
                if (editingId) {
                    result = this.updateTag(editingId, name, selectedColor);
                } else {
                    result = this.createTag(name, selectedColor);
                }

                if (result) {
                    // Success
                    if (editingId) {
                        editingId = null;
                        addBtn.textContent = this.t('conversationsNewTag') || 'New Tag';
                    }
                    nameInput.value = '';
                    // Reset color selection? Maybe keep it.
                    renderList();

                    // Refresh the list of all visible sessions (because tag modifications will affect all sessions that use the tag)
                    this.container.querySelectorAll('.conversations-list').forEach((list) => {
                        const fid = list.dataset.folderId;
                        if (fid) this.renderConversationList(fid, list);
                    });
                }
                // If result is null, validation failed (toast already shown), keep input for user to fix
            });

            formSection.appendChild(addBtn);
            content.appendChild(formSection);
            dialog.appendChild(content);

            overlay.appendChild(dialog);
            document.body.appendChild(overlay);

            // render list
            renderList();

            // Click on the mask to close
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) overlay.remove();
            });

            // ESC close
            overlay.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') overlay.remove();
            });

            // Focus input
            nameInput.focus();
        }
    }

    /**
     * Universal Outline Manager * Responsible for UI rendering, interaction and state management of the outline * Data sources are provided by external adapters*/
    class OutlineManager {
        constructor(config) {
            this.container = config.container;
            this.settings = config.settings;
            this.siteAdapter = config.siteAdapter; // Used to get scrolling containers, etc.
            this.onSettingsChange = config.onSettingsChange;
            this.onJumpBefore = config.onJumpBefore; // Callback before jump, used to save the anchor point
            this.t = config.i18n || ((k) => k);

            this.state = {
                tree: null,
                treeKey: '',
                minLevel: 1,
                expandLevel: this.settings.outline?.maxLevel ?? 6,
                includeUserQueries: this.settings.outline?.showUserQueries ?? false, // Whether to display user questions
                levelCounts: {},
                isAllExpanded: false,
                rawOutline: [],
                // Search related status
                searchQuery: '',
                searchLevelManual: false, // Flag if the user manually adjusted the hierarchy while searching
                searchResults: null, // Store search matching information { matchedIds: Set, relevantIds: Set }
                preSearchState: null, // State snapshot before search
            };

            // Automatic updates related
            this.observer = null;
            this.updateDebounceTimer = null;
            this.isActive = false; // Mark whether Tab is active

            // Synchronous scrolling related
            this.syncScrollHandler = null;
            this.syncScrollThrottleTimer = null;
            this.currentHighlightedItem = null;

            this.init();
        }

        init() {
            this.createUI();
            this.updateAutoUpdateState();
        }

        setActive(active) {
            this.isActive = active;
            this.updateAutoUpdateState();
            this.updateSyncScrollState();
        }

        updateAutoUpdateState() {
            // Observer is only enabled if: Outlining is on AND Auto-update is on AND Tab is active
            const shouldEnable = this.settings.outline?.enabled && this.settings.outline?.autoUpdate && this.isActive;

            if (shouldEnable) {
                this.startObserver();
            } else {
                this.stopObserver();
            }
        }

        // ========== Synchronous scrolling function ==========
        updateSyncScrollState() {
            const shouldEnable = this.settings.outline?.enabled && this.settings.outline?.syncScroll && this.isActive;
            if (shouldEnable) {
                this.startSyncScroll();
            } else {
                this.stopSyncScroll();
            }
        }

        startSyncScroll(retryCount = 0) {
            if (this.syncScrollHandler) return;
            if (!this.siteAdapter) return;

            const scrollContainer = this.siteAdapter.getScrollContainer();
            if (!scrollContainer) {
                // The scrolling container may not be ready yet and will be retried up to 10 times with 300ms intervals (3 seconds total)
                if (retryCount < 10) {
                    setTimeout(() => {
                        if (this.settings.outline?.syncScroll && this.isActive && !this.syncScrollHandler) {
                            this.startSyncScroll(retryCount + 1);
                        }
                    }, 300);
                }
                return;
            }

            this.syncScrollHandler = () => {
                // Pause sync in search mode
                if (this.state.searchQuery) return;

                // Throttle: 200ms
                if (this.syncScrollThrottleTimer) return;
                this.syncScrollThrottleTimer = setTimeout(() => {
                    this.syncScrollThrottleTimer = null;
                    this.handleSyncScroll();
                }, 200);
            };

            scrollContainer.addEventListener('scroll', this.syncScrollHandler, { passive: true });
        }

        stopSyncScroll() {
            if (!this.syncScrollHandler) return;
            if (!this.siteAdapter) return;

            const scrollContainer = this.siteAdapter.getScrollContainer();
            if (scrollContainer) {
                scrollContainer.removeEventListener('scroll', this.syncScrollHandler);
            }
            this.syncScrollHandler = null;

            // Clear throttling timer
            if (this.syncScrollThrottleTimer) {
                clearTimeout(this.syncScrollThrottleTimer);
                this.syncScrollThrottleTimer = null;
            }

            // Remove current highlight
            if (this.currentHighlightedItem) {
                this.currentHighlightedItem.classList.remove('sync-highlight');
                this.currentHighlightedItem = null;
            }
        }

        handleSyncScroll() {
            if (!this.state.tree || this.state.tree.length === 0) return;
            if (!this.siteAdapter) return;

            const scrollContainer = this.siteAdapter.getScrollContainer();
            if (!scrollContainer) return;

            // flatten tree structure
            const flattenTree = (items) => {
                const result = [];
                items.forEach((item) => {
                    result.push(item);
                    if (item.children && item.children.length > 0) {
                        result.push(...flattenTree(item.children));
                    }
                });
                return result;
            };
            const allItems = flattenTree(this.state.tree);

            // Find the first outline element in the current viewable area
            const containerRect = scrollContainer.getBoundingClientRect();
            const viewportTop = containerRect.top;
            const viewportBottom = containerRect.bottom;

            let currentItem = null;
            for (const item of allItems) {
                if (!item.element || !item.element.isConnected) continue;
                const rect = item.element.getBoundingClientRect();
                if (rect.top >= viewportTop && rect.top < viewportBottom) {
                    currentItem = item;
                    break;
                }
                if (rect.top < viewportTop && rect.bottom > viewportTop) {
                    currentItem = item;
                    break;
                }
            }

            if (!currentItem) return;

            // Remove old highlighting
            if (this.currentHighlightedItem) {
                this.currentHighlightedItem.classList.remove('sync-highlight');
            }

            // Find the corresponding DOM element in the outline panel
            const outlineList = document.getElementById('outline-list');
            if (!outlineList) return;

            let outlineItem = outlineList.querySelector(`.outline-item[data-index="${currentItem.index}"]`);
            if (!outlineItem) return;

            // If the target item is hidden (collapsed), look up for the visible parent
            if (outlineItem.classList.contains('outline-hidden')) {
                let parent = outlineItem.previousElementSibling;
                while (parent) {
                    if (parent.classList.contains('outline-item') && !parent.classList.contains('outline-hidden')) {
                        // Find the visible parent and check if its data-level is smaller than the current item (make sure it is the parent and not the sibling)
                        const parentLevel = parseInt(parent.dataset.level, 10);
                        const currentLevel = parseInt(outlineItem.dataset.level, 10);
                        if (parentLevel < currentLevel) {
                            outlineItem = parent;
                            break;
                        }
                    }
                    parent = parent.previousElementSibling;
                }
                // If it is still hidden, give up highlighting.
                if (outlineItem.classList.contains('outline-hidden')) return;
            }

            // Add highlight
            outlineItem.classList.add('sync-highlight');
            this.currentHighlightedItem = outlineItem;

            // Scroll the outline panel slightly to make highlighted items visible (if outside the viewport)
            const wrapper = document.getElementById('outline-list-wrapper');
            if (wrapper) {
                const wrapperRect = wrapper.getBoundingClientRect();
                const itemRect = outlineItem.getBoundingClientRect();
                // If the highlighted item is outside the visible area, scroll to make it visible
                if (itemRect.top < wrapperRect.top || itemRect.bottom > wrapperRect.bottom) {
                    const scrollOffset = itemRect.top - wrapperRect.top - wrapperRect.height / 2 + itemRect.height / 2;
                    wrapper.scrollBy({ top: scrollOffset, behavior: 'smooth' });
                }
            }
        }

        startObserver() {
            if (this.observer) return;

            // Find the chat record container as the observation target
            // Now that we've added getChatContentSelectors, maybe we can use that?
            // But for outlines, new titles may be generated as long as the DOM changes. Observing body is probably the most reliable but has the worst performance.
            // Watching the chat container is a compromise.
            // Reusing SiteAdapter's getScrollContainer usually results in the main scroll container.
            // Or use getResponseContainerSelector
            // Since Gemini Business returns empty, we try to observe document.body, and with anti-shake, the performance should be controllable.

            this.observer = new MutationObserver(() => {
                this.triggerAutoUpdate();
            });

            this.observer.observe(document.body, {
                childList: true,
                subtree: true,
                characterData: true, // Title text changes must also be detected
            });
            console.log('Gemini Helper: Outline Auto-Update Started');
        }

        stopObserver() {
            if (this.observer) {
                this.observer.disconnect();
                this.observer = null;
                console.log('Gemini Helper: Outline Auto-Update Stopped');
            }
            if (this.updateDebounceTimer) {
                clearTimeout(this.updateDebounceTimer);
                this.updateDebounceTimer = null;
            }
        }

        triggerAutoUpdate() {
            const interval = (this.settings.outline?.updateInterval || 5) * 1000;

            // If you are already waiting for an update, there is no need to reset the timer (this is the key difference between throttle/debounce)
            // We hope: As long as there is a request, it will be executed at some point in the future, but not frequently.
            // Strategy: If timer exists, it means that the update has been scheduled, do nothing (let it trigger at the original time)
            // Only if timer does not exist, set a new one
            if (!this.updateDebounceTimer) {
                this.updateDebounceTimer = setTimeout(() => {
                    this.executeAutoUpdate();
                }, interval);
            }
        }

        executeAutoUpdate() {
            if (this.updateDebounceTimer) {
                clearTimeout(this.updateDebounceTimer);
                this.updateDebounceTimer = null;
            }

            // Trigger update callback (defined in GeminiHelper, actually call refreshOutline)
            if (this.config && this.config.onAutoUpdate) {
                this.config.onAutoUpdate();
            }

            // Send custom events to notify external refreshes
            window.dispatchEvent(new CustomEvent('gemini-helper-outline-auto-refresh'));
        }

        createUI() {
            const container = this.container;
            clearElement(container);

            const content = createElement('div', { className: 'outline-content' });

            // Fixed toolbar
            const toolbar = createElement('div', { className: 'outline-fixed-toolbar' });

            // First row: button and search placeholder
            const row1 = createElement('div', { className: 'outline-toolbar-row' });

            // User question group button
            const groupBtn = createElement(
                'button',
                {
                    className: 'outline-toolbar-btn' + (this.settings.outline?.showUserQueries ? ' active' : ''),
                    id: 'outline-group-btn',
                    title: this.t('outlineShowUserQueriesTooltip'),
                },
                '🙋',
            );
            groupBtn.addEventListener('click', () => this.toggleGroupMode());
            row1.appendChild(groupBtn);

            // Helper function for creating expand/collapse SVG icons
            const createExpandIcon = () => {
                const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                svg.setAttribute('viewBox', '0 0 16 16');
                svg.setAttribute('fill', 'none');
                svg.setAttribute('stroke', 'currentColor');
                svg.setAttribute('stroke-width', '2');
                svg.style.width = '14px';
                svg.style.height = '14px';
                // circle
                const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                circle.setAttribute('cx', '8');
                circle.setAttribute('cy', '8');
                circle.setAttribute('r', '6.5');
                svg.appendChild(circle);
                // horizontal line
                const h = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                h.setAttribute('x1', '4');
                h.setAttribute('y1', '8');
                h.setAttribute('x2', '12');
                h.setAttribute('y2', '8');
                svg.appendChild(h);
                // vertical line (⊕ unique)
                const v = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                v.setAttribute('x1', '8');
                v.setAttribute('y1', '4');
                v.setAttribute('x2', '8');
                v.setAttribute('y2', '12');
                svg.appendChild(v);
                return svg;
            };
            const createCollapseIcon = () => {
                const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                svg.setAttribute('viewBox', '0 0 16 16');
                svg.setAttribute('fill', 'none');
                svg.setAttribute('stroke', 'currentColor');
                svg.setAttribute('stroke-width', '2');
                svg.style.width = '14px';
                svg.style.height = '14px';
                // circle
                const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                circle.setAttribute('cx', '8');
                circle.setAttribute('cy', '8');
                circle.setAttribute('r', '6.5');
                svg.appendChild(circle);
                // horizontal line
                const h = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                h.setAttribute('x1', '4');
                h.setAttribute('y1', '8');
                h.setAttribute('x2', '12');
                h.setAttribute('y2', '8');
                svg.appendChild(h);
                return svg;
            };
            // Save to class instance for subsequent switching use
            this._createExpandIcon = createExpandIcon;
            this._createCollapseIcon = createCollapseIcon;

            // Expand/collapse buttons (use SVG icons for cross-platform consistency)
            const expandBtn = createElement('button', {
                className: 'outline-toolbar-btn',
                id: 'outline-expand-btn',
                title: this.t('outlineExpandAll'),
            });
            expandBtn.appendChild(createExpandIcon());
            expandBtn.addEventListener('click', () => this.toggleExpandAll());
            row1.appendChild(expandBtn);

            // Position the current location button (uses SVG icons to ensure cross-platform consistency)
            const locateBtn = createElement('button', {
                className: 'outline-toolbar-btn',
                id: 'outline-locate-btn',
                title: this.t('outlineLocateCurrent'),
            });
            // Create target icon SVG (crosshair/target style)
            const locateSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            // Use a smaller viewBox to let graphic content take up a larger proportion
            locateSvg.setAttribute('viewBox', '0 0 18 18');
            locateSvg.setAttribute('fill', 'none');
            locateSvg.setAttribute('stroke', 'currentColor');
            locateSvg.setAttribute('stroke-width', '2');
            locateSvg.setAttribute('stroke-linecap', 'round');
            locateSvg.setAttribute('stroke-linejoin', 'round');
            locateSvg.style.width = '18px';
            locateSvg.style.height = '18px';
            // Circle (center 9,9 radius 4.5)
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', '9');
            circle.setAttribute('cy', '9');
            circle.setAttribute('r', '4.5');
            locateSvg.appendChild(circle);
            // Crosshairs (from edge to circle)
            const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line1.setAttribute('x1', '9');
            line1.setAttribute('y1', '1');
            line1.setAttribute('x2', '9');
            line1.setAttribute('y2', '3.5');
            locateSvg.appendChild(line1);
            const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line2.setAttribute('x1', '9');
            line2.setAttribute('y1', '14.5');
            line2.setAttribute('x2', '9');
            line2.setAttribute('y2', '17');
            locateSvg.appendChild(line2);
            const line3 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line3.setAttribute('x1', '1');
            line3.setAttribute('y1', '9');
            line3.setAttribute('x2', '3.5');
            line3.setAttribute('y2', '9');
            locateSvg.appendChild(line3);
            const line4 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line4.setAttribute('x1', '14.5');
            line4.setAttribute('y1', '9');
            line4.setAttribute('x2', '17');
            line4.setAttribute('y2', '9');
            locateSvg.appendChild(line4);
            locateBtn.appendChild(locateSvg);
            locateBtn.addEventListener('click', () => this.locateCurrentPosition());
            row1.appendChild(locateBtn);

            // scroll button
            const scrollBtn = createElement(
                'button',
                {
                    className: 'outline-toolbar-btn',
                    id: 'outline-scroll-btn',
                    title: this.t('outlineScrollBottom'),
                },
                '⬇',
            );
            scrollBtn.addEventListener('click', () => this.scrollList());
            row1.appendChild(scrollBtn);

            // search box area
            const searchWrapper = createElement('div', { className: 'outline-search-wrapper' });

            const searchInput = createElement('input', {
                type: 'text',
                className: 'outline-search-input',
                placeholder: this.t('outlineSearch'),
                value: this.state.searchQuery,
            });

            const clearBtn = createElement(
                'button',
                {
                    className: 'outline-search-clear hidden',
                    title: this.t('clear'),
                },
                '×',
            );

            // Search event handling
            let debounceTimer;
            searchInput.addEventListener('input', (e) => {
                const val = e.target.value;
                clearBtn.classList.toggle('hidden', !val);

                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    this.handleSearch(val.trim());
                }, 300);
            });

            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    searchInput.value = '';
                    clearBtn.classList.add('hidden');
                    this.handleSearch('');
                    searchInput.blur();
                }
            });

            clearBtn.addEventListener('click', () => {
                searchInput.value = '';
                clearBtn.classList.add('hidden');
                this.handleSearch('');
                searchInput.focus();
            });

            searchWrapper.appendChild(searchInput);
            searchWrapper.appendChild(clearBtn);
            row1.appendChild(searchWrapper);

            toolbar.appendChild(row1);

            // Second row: level slider
            const row2 = createElement('div', { className: 'outline-toolbar-row' });
            const sliderContainer = createElement('div', { className: 'outline-level-slider-container' });

            // Hierarchy node
            const dotsContainer = createElement('div', { className: 'outline-level-dots', id: 'outline-level-dots' });
            const levelLine = createElement('div', { className: 'outline-level-line' });
            const levelProgress = createElement('div', {
                className: 'outline-level-progress',
                id: 'outline-level-progress',
            });
            levelLine.appendChild(levelProgress);
            dotsContainer.appendChild(levelLine);

            // Create 6 hierarchical nodes (0 means no expansion, 1-6 means hierarchical)
            for (let i = 0; i <= 6; i++) {
                const dot = createElement('div', {
                    className: `outline-level-dot ${i <= this.state.expandLevel ? 'active' : ''}`,
                    'data-level': i,
                });
                const tooltip = createElement('div', { className: 'outline-level-dot-tooltip' });
                if (i === 0) {
                    tooltip.textContent = '⊖'; // Do not expand
                } else {
                    tooltip.textContent = `H${i}: 0`;
                }
                dot.appendChild(tooltip);
                dot.addEventListener('click', () => this.setLevel(i));
                dotsContainer.appendChild(dot);
            }

            sliderContainer.appendChild(dotsContainer);
            row2.appendChild(sliderContainer);
            toolbar.appendChild(row2);
            content.appendChild(toolbar);

            // Search results statistics bar (inserted between toolbar and list)
            const resultBar = createElement('div', {
                className: 'outline-result-bar hidden',
                id: 'outline-result-bar',
            });
            content.appendChild(resultBar);

            // Outline list wrapper (scrollable)
            const listWrapper = createElement('div', { className: 'outline-list-wrapper', id: 'outline-list-wrapper' });
            const list = createElement('div', { className: 'outline-list', id: 'outline-list' });
            listWrapper.appendChild(list);
            content.appendChild(listWrapper);

            container.appendChild(content);
        }

        // Refresh data
        update(outlineData) {
            const listContainer = document.getElementById('outline-list');
            if (!listContainer) return;

            clearElement(listContainer);

            if (!outlineData || outlineData.length === 0) {
                listContainer.appendChild(createElement('div', { className: 'outline-empty' }, this.t('outlineEmpty')));
                return;
            }

            // Save original outline
            this.state.rawOutline = outlineData;

            // Count the number of levels
            this.state.levelCounts = {};
            outlineData.forEach((item) => {
                this.state.levelCounts[item.level] = (this.state.levelCounts[item.level] || 0) + 1;
            });
            this.updateTooltips();

            // Smart indentation: detect the highest level (exclude user question nodes and only consider the title of the AI reply)
            const headingLevels = outlineData.filter((item) => !item.isUserQuery).map((item) => item.level);
            const minLevel = headingLevels.length > 0 ? Math.min(...headingLevels) : 1;
            this.state.minLevel = minLevel;

            // Before reconstructing the tree, capture the current folding state
            const currentStateMap = {};
            if (this.state.tree) {
                this.captureTreeState(this.state.tree, currentStateMap);
            }

            // Build a tree structure
            const outlineKey = outlineData.map((i) => i.text).join('|');
            // Whenever the key changes or it is built for the first time, the tree is rebuilt.
            // Note: The key will continue to change during real-time updates, so the tree must be rebuilt each time to include the new nodes.
            // But we need to keep the user in the collapsed state
            if (this.state.treeKey !== outlineKey || !this.state.tree) {
                this.state.tree = this.buildTree(outlineData, minLevel);
                this.state.treeKey = outlineKey;
            }
            const tree = this.state.tree;

            // Restore folded state
            // Strategy: First initialize the folded state of all nodes according to displayLevel, and then restore the state of manual operation by the user.
            const displayLevel = this.state.expandLevel ?? 6;
            // Dynamically adjust the minimum effective level according to whether user questions are enabled or not.
            const minDisplayLevel = this.state.includeUserQueries ? 0 : 1;
            const effectiveDisplayLevel = displayLevel < minDisplayLevel ? minDisplayLevel : displayLevel;

            // 1. First initialize all nodes (including new nodes) according to default rules
            this.initializeCollapsedState(tree, effectiveDisplayLevel);

            // 2. Restore the user’s previous manual operation (only affects old nodes, new nodes remain initialized)
            if (Object.keys(currentStateMap).length > 0) {
                this.restoreTreeState(tree, currentStateMap);
            }

            // If in search mode, search tags need to be reapplied
            if (this.state.searchQuery) {
                this.performSearch(this.state.searchQuery, false); // false = do not trigger additional refreshes
            }

            // rendering
            this.refreshCurrent();
        }

        // Handle search input
        handleSearch(query) {
            if (!query) {
                // === End search ===
                // 1. Clear search status
                this.state.searchQuery = '';
                this.state.searchResults = null;
                this.state.searchLevelManual = false;

                // 2. Hide the results bar
                const resultBar = document.getElementById('outline-result-bar');
                if (resultBar) resultBar.classList.add('hidden');

                // 3. Restore folded state
                if (this.state.tree) {
                    // 3.1 First reset to the globally set hierarchical state (cover the bottom)
                    const displayLevel = this.state.expandLevel ?? 6;
                    this.clearForceExpandedState(this.state.tree, displayLevel);

                    // 3.2 If there is a state snapshot before the search, restore it (overwrite the default state)
                    if (this.state.preSearchState) {
                        this.restoreTreeState(this.state.tree, this.state.preSearchState);
                        this.state.preSearchState = null; // Clear snapshot after recovery
                    }
                }

                this.refreshCurrent();
                return;
            }

            // === Start or update search ===

            // If you enter the search state from no search state, save the current snapshot
            if (!this.state.searchQuery && this.state.tree) {
                this.state.preSearchState = {};
                this.captureTreeState(this.state.tree, this.state.preSearchState);

                // Fix Issue 2: Reset all states before searching (collapse all + clear manual expansion flag)
                // In this way, the search results will only display matching paths and will not be interfered by previous manual expansion.
                this.clearForceExpandedState(this.state.tree, 0);
            }

            this.state.searchQuery = query;
            this.state.searchLevelManual = false; // Reset manual level markers
            this.performSearch(query);
            this.refreshCurrent();
        }

        // Perform search calculations
        performSearch(query, updateUI = true) {
            if (!this.state.tree) return;

            const normalize = (str) => str.toLowerCase();
            const normalizedQuery = normalize(query);
            let matchCount = 0;

            // Recursive tag tree
            // Return value: { isMatch: boolean, hasMatchedDescendant: boolean }
            const traverse = (nodes) => {
                let hasAnyMatch = false;
                nodes.forEach((node) => {
                    const isMatch = normalize(node.text).includes(normalizedQuery);
                    if (isMatch) matchCount++;

                    node.isMatch = isMatch;

                    if (node.children && node.children.length > 0) {
                        const childResult = traverse(node.children);
                        node.hasMatchedDescendant = childResult;
                    } else {
                        node.hasMatchedDescendant = false;
                    }

                    // If there are matching subkeys, automatically expand
                    if (node.hasMatchedDescendant) {
                        node.collapsed = false;
                        // node.forceExpanded = true; // Optional: Do you want to force the mark to be expanded? Not needed at the moment, just collapse=false
                    }

                    if (isMatch || node.hasMatchedDescendant) {
                        hasAnyMatch = true;
                    }
                });
                return hasAnyMatch;
            };

            traverse(this.state.tree);

            // Update results bar
            if (updateUI) {
                const resultBar = document.getElementById('outline-result-bar');
                if (resultBar) {
                    resultBar.textContent = `${matchCount} ${this.t('outlineSearchResult')}`;
                    resultBar.classList.remove('hidden');
                }
            }
        }

        // Get the serial number of the user question node among all user questions (starting from 1)
        getUserQueryIndex(targetIndex) {
            if (!this.state.tree) return 0;
            let count = 0;
            const countInTree = (items) => {
                for (const item of items) {
                    if (item.isUserQuery) {
                        count++;
                        if (item.index === targetIndex) return count;
                    }
                    if (item.children && item.children.length > 0) {
                        const result = countInTree(item.children);
                        if (result > 0) return result;
                    }
                }
                return 0;
            };
            return countInTree(this.state.tree);
        }

        // Internal refresh (for interactive updates)
        refreshCurrent() {
            const listContainer = document.getElementById('outline-list');
            if (this.state.tree && listContainer) {
                clearElement(listContainer);

                // Determine the current display level limit
                // If in search mode and not manually adjusted, show all levels (Infinity)
                // Otherwise use the set expandLevel
                let displayLevel;
                if (this.state.searchQuery && !this.state.searchLevelManual) {
                    displayLevel = 100; // large enough to show all
                } else {
                    displayLevel = this.state.expandLevel ?? 6;
                }

                // Dynamically adjust the minimum effective level according to whether user questions are enabled or not.
                // - When user questions are enabled: displayLevel = 0 is meaningful (only user questions are displayed)
                // - When user questions are not enabled: the minimum displayLevel is 1 (because the minimum AI title is H1)
                const minDisplayLevel = this.state.includeUserQueries ? 0 : 1;
                if (displayLevel < minDisplayLevel) {
                    displayLevel = minDisplayLevel;
                }

                this.renderItems(listContainer, this.state.tree, this.state.minLevel, displayLevel);
            }
        }

        // Build a tree structure
        buildTree(outline, minLevel) {
            const tree = [];
            const stack = [];

            outline.forEach((item, index) => {
                // User question node fixed relativeLevel = 0
                // AI title nodes use level - minLevel + 1 (to achieve level improvement)
                const relativeLevel = item.isUserQuery ? 0 : item.level - minLevel + 1;
                const node = {
                    ...item,
                    relativeLevel,
                    index,
                    children: [],
                    collapsed: false,
                };

                // Find parent node
                while (stack.length > 0 && stack[stack.length - 1].relativeLevel >= relativeLevel) {
                    stack.pop();
                }

                if (stack.length === 0) {
                    tree.push(node);
                } else {
                    stack[stack.length - 1].children.push(node);
                }

                stack.push(node);
            });

            return tree;
        }

        // Render outline items
        // Note: Use relativeLevel to determine the level, consistent with the visual level
        // - User question node relativeLevel = 0
        // - AI title node relativeLevel = 1, 2, 3... (has been intelligently improved)
        renderItems(container, items, minLevel, displayLevel, parentCollapsed = false, parentForceExpanded = false) {
            // Determine the relativeLevel of the root node according to whether user questions are enabled.
            // - Enable user questions: the root node is the user question node, relativeLevel = 0
            // - Do not enable user questions: the root node is the highest level AI title, relativeLevel = 1
            const minRelativeLevel = this.state.includeUserQueries ? 0 : 1;

            items.forEach((item) => {
                const hasChildren = item.children && item.children.length > 0;
                // Use relativeLevel to determine whether it is the root node (user question or top-level title)
                const isRootNode = item.relativeLevel === minRelativeLevel;

                let shouldShow;

                // Calculate visibility: use relativeLevel compared with displayLevel
                const isLevelAllowed = item.relativeLevel <= displayLevel || parentForceExpanded;

                if (isRootNode) {
                    // Top-level node logic
                    if (this.state.searchQuery) {
                        // Fix: Strictly control top-level display in search mode, regardless of whether there is manual hierarchical operation
                        // Ensure that Expand All does not display irrelevant top-level nodes
                        shouldShow = item.isMatch || item.hasMatchedDescendant;
                    } else {
                        // Normal mode: Just exist
                        shouldShow = true;
                    }
                } else {
                    // non-top node
                    const isRelevant = !this.state.searchQuery || item.isMatch || item.hasMatchedDescendant || parentForceExpanded;
                    // Note: parentForceExpanded means that the parent has been manually clicked, and the children should be displayed at this time (even if they do not match)

                    // Comprehensive judgment
                    if (this.state.searchQuery && !this.state.searchLevelManual) {
                        // Pure search mode: display when relevant, ignore hierarchy
                        // But if parentForceExpanded, it also displays
                        shouldShow = isRelevant && !parentCollapsed;
                    } else if (this.state.searchQuery && this.state.searchLevelManual) {
                        // Search with level restrictions
                        // Must be related AND level allowed
                        shouldShow = isRelevant && isLevelAllowed && !parentCollapsed;
                    } else {
                        // Normal mode
                        shouldShow = isLevelAllowed && !parentCollapsed;
                    }
                }

                // If the parent is collapsed, you will definitely not be able to see it.
                if (parentCollapsed) shouldShow = false;

                // Build CSS class names
                // User question nodes use relativeLevel (0)
                // Title nodes use relativeLevel, so that the level will automatically increase (for example, H2 becomes level 1)
                let cssLevel = item.relativeLevel;

                let itemClassName = `outline-item outline-level-${cssLevel}`;
                if (item.isUserQuery) {
                    itemClassName += ' user-query-node';
                }

                const itemEl = createElement('div', {
                    className: itemClassName,
                    'data-index': item.index,
                    'data-level': item.relativeLevel,
                });

                const isExpanded = hasChildren && !item.collapsed;
                const toggle = createElement(
                    'span',
                    {
                        className: `outline-item-toggle ${hasChildren ? (isExpanded ? 'expanded' : '') : 'invisible'}`,
                    },
                    '▸',
                );

                if (hasChildren) {
                    toggle.addEventListener('click', (e) => {
                        e.stopPropagation();
                        item.collapsed = !item.collapsed;
                        if (!item.collapsed) {
                            item.forceExpanded = true;
                        }
                        toggle.classList.toggle('expanded', !item.collapsed);
                        this.refreshCurrent();
                    });
                }
                itemEl.appendChild(toggle);

                // Add a serial number badge (icon + subscript number) to the user question node
                if (item.isUserQuery) {
                    const queryNumber = this.getUserQueryIndex(item.index);
                    const badge = createElement('span', { className: 'user-query-badge' });
                    const icon = createElement('span', { className: 'user-query-badge-icon' }, '💬');
                    const number = createElement('span', { className: 'user-query-badge-number' }, `${queryNumber}`);
                    badge.appendChild(icon);
                    badge.appendChild(number);
                    itemEl.appendChild(badge);
                }

                const textEl = createElement('span', { className: 'outline-item-text' });

                // Highlighting
                if (this.state.searchQuery && item.isMatch) {
                    try {
                        const query = this.state.searchQuery;
                        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                        const regex = new RegExp(`(${escapedQuery})`, 'gi');
                        const parts = item.text.split(regex);

                        clearElement(textEl);
                        parts.forEach((part) => {
                            if (part.toLowerCase() === query.toLowerCase()) {
                                const mark = document.createElement('mark');
                                mark.textContent = part;
                                mark.style.backgroundColor = 'rgba(255, 235, 59, 0.5)';
                                mark.style.color = 'inherit';
                                mark.style.padding = '0';
                                mark.style.borderRadius = '2px';
                                textEl.appendChild(mark);
                            } else {
                                textEl.appendChild(document.createTextNode(part));
                            }
                        });
                    } catch (e) {
                        textEl.textContent = item.text;
                        textEl.title = item.text; // Add tooltip
                    }
                } else {
                    textEl.textContent = item.text;
                    textEl.title = item.text; // Add tooltip
                }
                itemEl.appendChild(textEl);

                // User asked to add a copy button
                if (item.isUserQuery) {
                    const copyBtn = createElement('span', { className: 'outline-item-copy-btn' });
                    copyBtn.title = 'Copy';

                    // Create SVG using DOM API (avoiding innerHTML's CSP issues)
                    const createCopyIcon = () => {
                        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                        svg.setAttribute('viewBox', '0 0 24 24');
                        svg.setAttribute('fill', 'none');
                        svg.setAttribute('stroke', 'currentColor');
                        svg.setAttribute('stroke-width', '2');
                        svg.setAttribute('stroke-linecap', 'round');
                        svg.setAttribute('stroke-linejoin', 'round');

                        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
                        rect.setAttribute('x', '9');
                        rect.setAttribute('y', '9');
                        rect.setAttribute('width', '13');
                        rect.setAttribute('height', '13');
                        rect.setAttribute('rx', '2');
                        rect.setAttribute('ry', '2');

                        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                        path.setAttribute('d', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1');

                        svg.appendChild(rect);
                        svg.appendChild(path);
                        return svg;
                    };

                    const createCheckIcon = () => {
                        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                        svg.setAttribute('viewBox', '0 0 24 24');
                        svg.setAttribute('fill', 'none');
                        svg.setAttribute('stroke', '#10b981');
                        svg.setAttribute('stroke-width', '2');
                        svg.setAttribute('stroke-linecap', 'round');
                        svg.setAttribute('stroke-linejoin', 'round');

                        const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
                        polyline.setAttribute('points', '20 6 9 17 4 12');

                        svg.appendChild(polyline);
                        return svg;
                    };

                    copyBtn.appendChild(createCopyIcon());

                    copyBtn.addEventListener('click', async (e) => {
                        e.stopPropagation(); // Prevent jump
                        try {
                            // Intelligent text acquisition: short text is cached directly, long text (truncated) is re-extracted from the DOM
                            let textToCopy = item.text;
                            if (item.isTruncated && item.element && item.element.isConnected) {
                                // Text is truncated, extract full text from DOM
                                textToCopy = this.siteAdapter.extractUserQueryText(item.element) || item.text;
                            }
                            await navigator.clipboard.writeText(textToCopy);
                            // Temporarily become a check mark feedback
                            copyBtn.replaceChildren(createCheckIcon());
                            setTimeout(() => {
                                copyBtn.replaceChildren(createCopyIcon());
                            }, 1500);
                        } catch (err) {
                            console.error('Failed to copy: ', err);
                        }
                    });
                    itemEl.appendChild(copyBtn);
                }

                itemEl.addEventListener('click', () => {
                    let targetElement = item.element;

                    // 1. Check if the element is valid
                    if (!targetElement || !targetElement.isConnected) {
                        // Try searching again
                        // Simple re-search strategy: find the most similar H? tag in the document based on the text content
                        // This is a caveat, Gemini dynamic rendering may cause elements to be rebuilt
                        const headings = document.querySelectorAll(`h${item.level}`);
                        for (const h of headings) {
                            if (h.textContent.trim() === item.text) {
                                targetElement = h;
                                break;
                            }
                        }
                    }

                    if (targetElement && targetElement.isConnected) {
                        // Callback before jump (used to save the current position as the anchor point)
                        if (this.onJumpBefore) {
                            this.onJumpBefore();
                        }
                        // Pass in __bypassLock: true to bypass the interception of ScrollLockManager
                        // Restore behavior: 'smooth', since we have already handled element re-finding, it should be compatible
                        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start', __bypassLock: true });
                        targetElement.classList.add('outline-highlight');
                        setTimeout(() => targetElement.classList.remove('outline-highlight'), 2000);
                    } else {
                        console.warn('Gemini Helper: Outline item element lost and not found:', item.text);
                    }
                });

                if (!shouldShow) {
                    itemEl.classList.add('outline-hidden');
                }

                container.appendChild(itemEl);

                if (hasChildren) {
                    const childParentCollapsed = item.collapsed || parentCollapsed;
                    this.renderItems(container, item.children, minLevel, displayLevel, childParentCollapsed, item.forceExpanded || parentForceExpanded);
                }
            });
        }

        // Initialize the collapsed state of the tree
        // Use relativeLevel to judge, consistent with the visual hierarchy
        initializeCollapsedState(items, displayLevel) {
            items.forEach((item) => {
                if (item.children && item.children.length > 0) {
                    // Use relativeLevel to determine whether all child nodes exceed the display level
                    const allChildrenHidden = item.children.every((child) => child.relativeLevel > displayLevel);
                    item.collapsed = allChildrenHidden;
                    this.initializeCollapsedState(item.children, displayLevel);
                } else {
                    item.collapsed = false;
                }
            });
        }

        // scroll list
        scrollList() {
            const wrapper = document.getElementById('outline-list-wrapper');
            const btn = document.getElementById('outline-scroll-btn');
            if (!wrapper || !btn) return;

            const isAtBottom = wrapper.scrollTop + wrapper.clientHeight >= wrapper.scrollHeight - 10;
            if (isAtBottom) {
                wrapper.scrollTo({ top: 0, behavior: 'smooth' });
                btn.textContent = '⬇';
                btn.title = this.t('outlineScrollBottom');
            } else {
                wrapper.scrollTo({ top: wrapper.scrollHeight, behavior: 'smooth' });
                btn.textContent = '⬆';
                btn.title = this.t('outlineScrollTop');
            }
        }

        // Locate the outline item corresponding to the current page position
        locateCurrentPosition() {
            if (!this.state.tree || this.state.tree.length === 0) return;
            if (!this.siteAdapter) return;

            // 0. If in search mode, clear the search first (make sure the target item can be displayed)
            if (this.state.searchQuery) {
                this.handleSearch('');
                // Clear search box contents
                const searchInput = document.querySelector('.outline-search-input');
                const clearBtn = document.querySelector('.outline-search-clear');
                if (searchInput) searchInput.value = '';
                if (clearBtn) clearBtn.classList.add('hidden');
            }

            // 1. Get the page scroll container
            const scrollContainer = this.siteAdapter.getScrollContainer();
            if (!scrollContainer) return;

            // 2. Collect elements of all outline items (flatten the tree structure)
            const flattenTree = (items) => {
                const result = [];
                items.forEach((item) => {
                    result.push(item);
                    if (item.children && item.children.length > 0) {
                        result.push(...flattenTree(item.children));
                    }
                });
                return result;
            };
            const allItems = flattenTree(this.state.tree);

            // 3. Find the first outline element in the current visible area
            const containerRect = scrollContainer.getBoundingClientRect();
            const viewportTop = containerRect.top;
            const viewportBottom = containerRect.bottom;

            let currentItem = null;
            for (const item of allItems) {
                if (!item.element || !item.element.isConnected) continue;

                const rect = item.element.getBoundingClientRect();
                // Determine whether the element is within the visible area (the top edge is within the viewport or the element spans the top of the viewport)
                if (rect.top >= viewportTop && rect.top < viewportBottom) {
                    currentItem = item;
                    break;
                }
                // If the element spans the top of the viewport (the bottom of the element is inside the viewport and the top is above the viewport)
                if (rect.top < viewportTop && rect.bottom > viewportTop) {
                    currentItem = item;
                    break;
                }
            }

            if (!currentItem) {
                // If not found, try to find the element closest to the top of the viewport
                let minDistance = Infinity;
                for (const item of allItems) {
                    if (!item.element || !item.element.isConnected) continue;
                    const rect = item.element.getBoundingClientRect();
                    const distance = Math.abs(rect.top - viewportTop);
                    if (distance < minDistance) {
                        minDistance = distance;
                        currentItem = item;
                    }
                }
            }

            if (!currentItem) return;

            // 4. Expand all parent nodes of the target item (make sure the target is visible)
            const expandParents = (items, targetIndex, parents = []) => {
                for (const item of items) {
                    if (item.index === targetIndex) {
                        // Find target, expand all parents
                        parents.forEach((p) => {
                            p.collapsed = false;
                            p.forceExpanded = true;
                        });
                        return true;
                    }
                    if (item.children && item.children.length > 0) {
                        if (expandParents(item.children, targetIndex, [...parents, item])) {
                            return true;
                        }
                    }
                }
                return false;
            };
            expandParents(this.state.tree, currentItem.index);

            // 5. Refresh the display (re-rendering is required after expanding the parent)
            this.refreshCurrent();

            // 6. Delay scrolling and highlighting (waiting for DOM updates)
            setTimeout(() => {
                const outlineList = document.getElementById('outline-list');
                if (!outlineList) return;

                // Find the corresponding outline item through data-index
                const outlineItem = outlineList.querySelector(`.outline-item[data-index="${currentItem.index}"]`);
                if (!outlineItem) return;

                // Scroll the outline panel to the item
                const wrapper = document.getElementById('outline-list-wrapper');
                if (wrapper) {
                    const wrapperRect = wrapper.getBoundingClientRect();
                    const itemRect = outlineItem.getBoundingClientRect();

                    // Calculate the distance required to scroll so that the target element is centered
                    const scrollOffset = itemRect.top - wrapperRect.top - wrapperRect.height / 2 + itemRect.height / 2;
                    wrapper.scrollBy({ top: scrollOffset, behavior: 'smooth' });
                }

                // Highlight this outline item
                outlineItem.classList.add('highlight');
                setTimeout(() => outlineItem.classList.remove('highlight'), 2000);
            }, 50);
        }

        // Expand/collapse all
        toggleExpandAll() {
            const btn = document.getElementById('outline-expand-btn');
            if (!btn) return;

            if (this.state.isAllExpanded) {
                // If "Only display user questions" is turned on, it should collapse to Level 0 (only display questions) when collapsed.
                // Otherwise collapse to the smallest heading level (usually 1)
                const targetLevel = this.settings.outline?.showUserQueries ? 0 : this.state.minLevel || 1;
                this.setLevel(targetLevel);
            } else {
                const maxActualLevel = Math.max(...Object.keys(this.state.levelCounts).map(Number), 1);
                this.setLevel(maxActualLevel);
            }
        }

        // Switch user question grouping mode
        toggleGroupMode() {
            const btn = document.getElementById('outline-group-btn');
            if (!this.settings.outline) return;

            // Switch settings
            this.settings.outline.showUserQueries = !this.settings.outline.showUserQueries;
            // Sync to state (for minDisplayLevel calculation)
            this.state.includeUserQueries = this.settings.outline.showUserQueries;

            // Update button state
            if (btn) {
                btn.classList.toggle('active', this.settings.outline.showUserQueries);
            }

            // Save settings
            if (this.onSettingsChange) this.onSettingsChange();

            // Trigger outline refresh
            window.dispatchEvent(new CustomEvent('gemini-helper-outline-auto-refresh'));
        }

        // Set level
        setLevel(level) {
            this.state.expandLevel = level;
            // Update external settings
            if (this.settings.outline) {
                this.settings.outline.maxLevel = level;
                if (this.onSettingsChange) this.onSettingsChange();
            }

            // Clear force expansion status
            if (this.state.tree) {
                this.clearForceExpandedState(this.state.tree, level);
            }

            // Update UI
            const dots = document.querySelectorAll('.outline-level-dot');
            dots.forEach((dot) => {
                const dotLevel = parseInt(dot.dataset.level, 10);
                dot.classList.toggle('active', dotLevel <= level);
            });

            const progress = document.getElementById('outline-level-progress');
            if (progress) {
                progress.style.width = `${(level / 6) * 100}%`;
            }

            // If the Slider was adjusted while in search mode, mark it as Manual
            if (this.state.searchQuery) {
                this.state.searchLevelManual = true;
                this.refreshCurrent();
            } else {
                // Non-search state, refreshCurrent may not be needed here as updateTooltips or elsewhere may trigger?
                // The original logic does not seem to explicitly call refreshCurrent, maybe it is called by toggleExpnadAll?
                // No, setLevel is called on click. So it must be refreshed.
                this.refreshCurrent();
            }

            const btn = document.getElementById('outline-expand-btn');
            const maxActualLevel = Math.max(...Object.keys(this.state.levelCounts).map(Number), 1);
            if (btn) {
                if (level >= maxActualLevel) {
                    btn.replaceChildren(this._createCollapseIcon ? this._createCollapseIcon() : document.createTextNode('⊖'));
                    btn.title = this.t('outlineCollapseAll');
                    this.state.isAllExpanded = true;
                } else {
                    btn.replaceChildren(this._createExpandIcon ? this._createExpandIcon() : document.createTextNode('⊕'));
                    btn.title = this.t('outlineExpandAll');
                    this.state.isAllExpanded = false;
                }
            }

            this.refreshCurrent();
        }

        // Clear force expansion status
        clearForceExpandedState(items, displayLevel) {
            items.forEach((item) => {
                item.forceExpanded = false;
                if (item.children && item.children.length > 0) {
                    const allChildrenHidden = item.children.every((child) => child.level > displayLevel);
                    item.collapsed = allChildrenHidden;
                    this.clearForceExpandedState(item.children, displayLevel);
                } else {
                    item.collapsed = false;
                }
            });
        }

        // Update tips
        updateTooltips() {
            const dots = document.querySelectorAll('.outline-level-dot');
            const showUserQueries = this.settings.outline?.showUserQueries || false;

            dots.forEach((dot) => {
                const level = parseInt(dot.dataset.level, 10);
                const tooltip = dot.querySelector('.outline-level-dot-tooltip');
                if (!tooltip) return;

                if (level === 0) {
                    // Level 0: In group mode, "Only display user questions" is displayed, otherwise a folding symbol is displayed.
                    tooltip.textContent = showUserQueries ? this.t('outlineOnlyUserQueries') : '⊖';
                } else {
                    const count = this.state.levelCounts[level] || 0;
                    tooltip.textContent = `H${level}: ${count}`;
                }
            });
        }

        // Capture the state of the tree (expanded/collapsed)
        captureTreeState(nodes, stateMap) {
            nodes.forEach((node) => {
                // Use level + text as key
                // Note: If there are exactly the same titles at the same level, it may conflict, but it is acceptable in the current scenario
                const key = `${node.level}_${node.text}`;
                const hasChildren = node.children && node.children.length > 0;
                stateMap[key] = {
                    collapsed: node.collapsed,
                    forceExpanded: node.forceExpanded,
                    hadChildren: hasChildren, // Record whether there are child nodes at that time, used to determine structural changes
                };

                if (hasChildren) {
                    this.captureTreeState(node.children, stateMap);
                }
            });
        }

        // Restoring the state of the tree
        // Strategy: Only restore the folded state when the node structure does not change from "no child node to child node"
        // This is to avoid: there are no child nodes when the user asks the question (collapsed=false), but there are child nodes after the AI replies.
        // At this time the new value calculated by initializeCollapsedState based on displayLevel should be respected.
        restoreTreeState(nodes, stateMap) {
            nodes.forEach((node) => {
                const key = `${node.level}_${node.text}`;
                const state = stateMap[key];
                if (state) {
                    const hasChildrenNow = node.children && node.children.length > 0;
                    const hadChildrenBefore = state.hadChildren;

                    // The collapsed state is restored only when "there were child nodes before or there are no child nodes now"
                    // That is: if it changes from "no child node" to "with child node", it will not be restored (the result of initializeCollapsedState will be retained)
                    if (hadChildrenBefore || !hasChildrenNow) {
                        node.collapsed = state.collapsed;
                    }

                    // forceExpanded can be restored unconditionally (this is a mark of manual operation by the user)
                    if (state.forceExpanded !== undefined) {
                        node.forceExpanded = state.forceExpanded;
                    }
                }

                if (node.children && node.children.length > 0) {
                    this.restoreTreeState(node.children, stateMap);
                }
            });
        }
    }

    /**
     * settings manager * Responsible for loading, saving and merging default values of all settings*/
    class SettingsManager {
        /**
         * Compatibility processing: ensure collapsedButtonsOrder contains all default buttons * New buttons will be automatically inserted before scrollBottom * @param {Array} savedOrder saved button order * @returns {Array} processed button order*/
        _migrateCollapsedButtonsOrder(savedOrder) {
            if (!savedOrder || savedOrder.length === 0) {
                return DEFAULT_COLLAPSED_BUTTONS_ORDER;
            }

            const savedIds = savedOrder.map((b) => b.id);
            const defaultIds = DEFAULT_COLLAPSED_BUTTONS_ORDER.map((b) => b.id);

            // Find the missing button
            const missingIds = defaultIds.filter((id) => !savedIds.includes(id));

            if (missingIds.length === 0) {
                return savedOrder;
            }

            // Make a copy to avoid modifying the original array
            let result = [...savedOrder];

            // Insert missing button before scrollBottom
            const scrollBottomIndex = result.findIndex((b) => b.id === 'scrollBottom');
            const insertIndex = scrollBottomIndex !== -1 ? scrollBottomIndex : result.length;

            missingIds.forEach((id) => {
                const defaultConfig = DEFAULT_COLLAPSED_BUTTONS_ORDER.find((b) => b.id === id);
                if (defaultConfig) {
                    result.splice(insertIndex, 0, { ...defaultConfig });
                }
            });

            // Save updated configuration
            GM_setValue(SETTING_KEYS.COLLAPSED_BUTTONS_ORDER, result);

            return result;
        }

        /**
         * Load settings * @param {SiteRegistry} registry site registry * @param {SiteAdapter} currentAdapter current adapter * @returns {Object} complete settings object*/
        load(registry, currentAdapter) {
            const widthSettings = GM_getValue(SETTING_KEYS.PAGE_WIDTH, DEFAULT_WIDTH_SETTINGS);
            const outlineSettings = GM_getValue(SETTING_KEYS.OUTLINE, DEFAULT_OUTLINE_SETTINGS);
            const promptsSettings = GM_getValue(SETTING_KEYS.PROMPTS_SETTINGS, DEFAULT_PROMPTS_SETTINGS);
            let tabOrder = GM_getValue(SETTING_KEYS.TAB_ORDER, DEFAULT_TAB_ORDER);

            // Compatible with old users: ensure that all default Tabs are in tabOrder
            // If there are new Tabs (such as conversations), they will be automatically added before settings
            const missingTabs = DEFAULT_TAB_ORDER.filter((tab) => !tabOrder.includes(tab));
            if (missingTabs.length > 0) {
                const settingsIndex = tabOrder.indexOf('settings');
                if (settingsIndex !== -1) {
                    // Insert missing Tab before settings
                    tabOrder = [...tabOrder.slice(0, settingsIndex), ...missingTabs, ...tabOrder.slice(settingsIndex)];
                } else {
                    // If there are no settings, add them directly.
                    tabOrder = [...tabOrder, ...missingTabs];
                }
                // Save the updated tabOrder
                GM_setValue(SETTING_KEYS.TAB_ORDER, tabOrder);
            }

            // Load model lock settings (isolate by site, but load configuration for all sites at once)
            const savedModelLockSettings = GM_getValue(SETTING_KEYS.MODEL_LOCK, {});
            const mergedModelLockConfig = {};

            // Compatible with old single adapter pattern (defensive code)
            const currentSiteId = currentAdapter ? currentAdapter.getSiteId() : 'unknown';

            // Iterate through all registered adapters, merging default and saved configurations
            if (registry && registry.adapters) {
                registry.adapters.forEach((adapter) => {
                    const siteId = adapter.getSiteId();
                    const defaults = adapter.getDefaultLockSettings();
                    mergedModelLockConfig[siteId] = { ...defaults, ...(savedModelLockSettings[siteId] || {}) };
                });
            } else if (currentAdapter) {
                const defaults = currentAdapter.getDefaultLockSettings();
                mergedModelLockConfig[currentSiteId] = { ...defaults, ...(savedModelLockSettings[currentSiteId] || {}) };
            }

            // Make sure the outline settings have default values (merge default configuration with saved configuration)
            const mergedOutlineSettings = { ...DEFAULT_OUTLINE_SETTINGS, ...outlineSettings };

            return {
                clearTextareaOnSend: GM_getValue(SETTING_KEYS.CLEAR_TEXTAREA_ON_SEND, false), // Off by default
                modelLockConfig: mergedModelLockConfig,
                pageWidth: widthSettings[currentSiteId] || DEFAULT_WIDTH_SETTINGS[currentSiteId],
                outline: mergedOutlineSettings,
                prompts: promptsSettings,
                tabOrder: tabOrder,
                preventAutoScroll: GM_getValue('gemini_prevent_auto_scroll', false),
                collapsedButtonsOrder: this._migrateCollapsedButtonsOrder(GM_getValue(SETTING_KEYS.COLLAPSED_BUTTONS_ORDER, DEFAULT_COLLAPSED_BUTTONS_ORDER)),
                tabSettings: { ...DEFAULT_TAB_SETTINGS, ...GM_getValue(SETTING_KEYS.TAB_SETTINGS, {}) },
                readingHistory: { ...DEFAULT_READING_HISTORY_SETTINGS, ...GM_getValue(SETTING_KEYS.READING_HISTORY, {}) },
                conversations: {
                    enabled: true,
                    syncUnpin: false,
                    ...GM_getValue(SETTING_KEYS.CONVERSATIONS_SETTINGS, {}),
                },
                // Default panel state
                defaultPanelState: GM_getValue(SETTING_KEYS.DEFAULT_PANEL_STATE, true),
                // Autohide panel
                autoHidePanel: GM_getValue(SETTING_KEYS.AUTO_HIDE_PANEL, false),
                // Theme mode (null=follow system/default, 'light', 'dark')
                themeMode: GM_getValue(`gemini_theme_mode_${currentAdapter ? currentAdapter.getSiteId() : 'default'}`, null),
                // Edge adsorption hiding function
                edgeSnapHide: GM_getValue('gemini_edge_snap_hide', false),
                // Watermark removal function
                watermarkRemoval: GM_getValue('gemini_watermark_removal', false),
            };
        }

        /**
         * Save settings * @param {Object} settings current settings object * @param {SiteAdapter} currentAdapter current adapter*/
        save(settings, currentAdapter) {
            GM_setValue(SETTING_KEYS.CLEAR_TEXTAREA_ON_SEND, settings.clearTextareaOnSend);

            // Save model lock settings (save the entire dictionary)
            GM_setValue(SETTING_KEYS.MODEL_LOCK, settings.modelLockConfig);

            // Save tab settings
            GM_setValue(SETTING_KEYS.TAB_SETTINGS, settings.tabSettings);

            // Save page width settings
            const allWidthSettings = GM_getValue(SETTING_KEYS.PAGE_WIDTH, DEFAULT_WIDTH_SETTINGS);
            if (currentAdapter) {
                allWidthSettings[currentAdapter.getSiteId()] = settings.pageWidth;
            }
            GM_setValue(SETTING_KEYS.PAGE_WIDTH, allWidthSettings);
            // Save outline settings
            GM_setValue(SETTING_KEYS.OUTLINE, settings.outline);
            // Save prompt word settings
            GM_setValue(SETTING_KEYS.PROMPTS_SETTINGS, settings.prompts);
            // Save tab order
            GM_setValue(SETTING_KEYS.TAB_ORDER, settings.tabOrder);
            // Save anti-roll settings
            GM_setValue('gemini_prevent_auto_scroll', settings.preventAutoScroll);
            // Save reading history settings
            GM_setValue(SETTING_KEYS.READING_HISTORY, settings.readingHistory);
            // Save session settings
            if (settings.conversations) {
                GM_setValue(SETTING_KEYS.CONVERSATIONS_SETTINGS, settings.conversations);
            }
            GM_setValue('gemini_default_panel_state', settings.defaultPanelState);
            GM_setValue('gemini_default_auto_hide', settings.autoHidePanel);
            // Save theme (using site-specific Key)
            if (currentAdapter) {
                GM_setValue(`gemini_theme_mode_${currentAdapter.getSiteId()}`, settings.themeMode);
            } else {
                GM_setValue('gemini_theme_mode_default', settings.themeMode);
            }
            // Save accordion button order
            GM_setValue(SETTING_KEYS.COLLAPSED_BUTTONS_ORDER, settings.collapsedButtonsOrder);
            // Save edge snapping hide settings
            GM_setValue('gemini_edge_snap_hide', settings.edgeSnapHide);
            // Save watermark removal settings
            GM_setValue('gemini_watermark_removal', settings.watermarkRemoval);
        }
    }

    /**
     * Copy Manager * Responsible for functions such as double-click copying of formulas and Markdown copying of tables.*/
    class CopyManager {
        #settings;
        #formulaCopyInitialized = false;
        #tableCopyInitialized = false;
        #formulaDblClickHandler = null;
        #stopTableWatch = null; // Stop function returned by DOMToolkit.each
        #injectTableButton = null;

        constructor(settings) {
            this.#settings = settings;
        }

        // ==================== Formula Copy ====================

        /**
         * Initialize formula double-click copy function * Disable formula text selection, double-click to copy LaTeX source code*/
        initFormulaCopy() {
            if (this.#formulaCopyInitialized) return;
            this.#formulaCopyInitialized = true;

            // Inject CSS
            const styleId = 'gh-formula-copy-style';
            if (!document.getElementById(styleId)) {
                const style = document.createElement('style');
                style.id = styleId;
                style.textContent = `
                    .math-block, .math-inline {
                        user-select: none !important;
                        cursor: pointer !important;
                    }
                    .math-block:hover, .math-inline:hover {
                        outline: 2px solid var(--gh-primary, #4285f4);
                        outline-offset: 2px;
                        border-radius: 4px;
                    }
                `;
                document.head.appendChild(style);
            }

            // Double-click event delegate processing
            this.#formulaDblClickHandler = (e) => {
                const mathEl = e.target.closest('.math-block, .math-inline');
                if (!mathEl) return;

                const latex = mathEl.getAttribute('data-math');
                if (!latex) {
                    console.warn('[FormulaCopy] No data-math attribute found');
                    return;
                }

                let copyText = latex;
                if (this.#settings.formulaDelimiterEnabled) {
                    const isBlock = mathEl.classList.contains('math-block');
                    copyText = isBlock ? `$$${latex}$$` : `$${latex}$`;
                }

                navigator.clipboard
                    .writeText(copyText)
                    .then(() => showToast(t('formulaCopied') || 'Formula copied'))
                    .catch((err) => {
                        console.error('[FormulaCopy] Copy failed:', err);
                        showToast(this.t('copyFailed'));
                    });

                e.preventDefault();
                e.stopPropagation();
            };

            document.addEventListener('dblclick', this.#formulaDblClickHandler, true);
        }

        /**
         * Destroy formula double-click copy function*/
        destroyFormulaCopy() {
            this.#formulaCopyInitialized = false;

            const style = document.getElementById('gh-formula-copy-style');
            if (style) style.remove();

            if (this.#formulaDblClickHandler) {
                document.removeEventListener('dblclick', this.#formulaDblClickHandler, true);
                this.#formulaDblClickHandler = null;
            }
        }

        // ==================== Table Copy ====================

        /**
         * Initialize table Markdown copy function*/
        initTableCopy() {
            if (this.#tableCopyInitialized) return;
            this.#tableCopyInitialized = true;

            // Inject CSS
            const styleId = 'gh-table-copy-style';
            if (!document.getElementById(styleId)) {
                const style = document.createElement('style');
                style.id = styleId;
                style.textContent = `
                    .gh-table-copy-btn {
                        position: absolute;
                        top: 4px;
                        right: 4px;
                        width: 28px;
                        height: 28px;
                        border: none;
                        border-radius: 6px;
                        background: var(--gh-bg-secondary, rgba(255,255,255,0.9));
                        color: var(--gh-text, #374151);
                        cursor: pointer;
                        font-size: 14px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        opacity: 0.7;
                        transition: opacity 0.2s, background 0.2s;
                        z-index: 10;
                        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                    }
                    .gh-table-container:hover .gh-table-copy-btn,
                    table-block:hover .gh-table-copy-btn {
                        opacity: 1;
                    }
                    .gh-table-copy-btn:hover {
                        background: var(--gh-primary, #4285f4);
                        color: white;
                    }
                `;
                document.head.appendChild(style);
            }

            // Button injection function
            this.#injectTableButton = (table) => {
                if (table.dataset.ghTableCopy) return;
                table.dataset.ghTableCopy = 'true';

                try {
                    // Try to find the native table container:
                    // - Gemini regular version: table-block
                    // - Gemini Business: ucs-markdown-table (inside Shadow DOM, closest may not be found)
                    // If neither exists, use the table's parent element (without creating a wrapper to avoid breaking streaming rendering)
                    let container = table.closest('table-block, ucs-markdown-table');
                    if (!container) {
                        container = table.parentNode;
                        if (!container) return;
                        // Add markup classes so CSS selectors can match
                        container.classList.add('gh-table-container');
                    }
                    container.style.position = 'relative';

                    const btn = document.createElement('button');
                    btn.className = 'gh-table-copy-btn';
                    btn.textContent = '📋';
                    btn.title = t('tableCopyLabel') || 'Copy Markdown';
                    // Detect whether it is in the Gemini Business container (with native buttons) and adjust the position to avoid obstruction
                    const isGeminiBusiness =
                        container.tagName?.toLowerCase() === 'ucs-markdown-table' || container.closest?.('ucs-markdown-table') || container.classList?.contains('gh-table-container');
                    const rightOffset = isGeminiBusiness ? '80px' : '4px';
                    // Use inline styles to ensure correct positioning (CSS may not penetrate Shadow DOM)
                    Object.assign(btn.style, {
                        position: 'absolute',
                        top: '4px',
                        right: rightOffset,
                        width: '28px',
                        height: '28px',
                        border: 'none',
                        borderRadius: '6px',
                        background: 'transparent',
                        cursor: 'pointer',
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: '0.6',
                        transition: 'opacity 0.2s, transform 0.2s',
                        zIndex: '10',
                    });
                    // hover effect
                    btn.addEventListener('mouseenter', () => {
                        btn.style.opacity = '1';
                        btn.style.transform = 'scale(1.1)';
                    });
                    btn.addEventListener('mouseleave', () => {
                        btn.style.opacity = '0.6';
                        btn.style.transform = 'scale(1)';
                    });

                    btn.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        const markdown = this.tableToMarkdown(table);
                        navigator.clipboard
                            .writeText(markdown)
                            .then(() => {
                                showToast(t('tableCopied') || 'Table copied');
                                btn.textContent = '✓';
                                setTimeout(() => {
                                    btn.textContent = '📋';
                                }, 1000);
                            })
                            .catch((err) => {
                                console.error('[TableCopy] Copy failed:', err);
                                showToast(this.t('copyFailed'));
                            });
                    });

                    container.appendChild(btn);
                } catch (err) {
                    console.error('[TableCopy] Error injecting button:', err);
                }
            };

            // Use DOMToolkit.each to continuously monitor the table (supports Shadow DOM penetration)
            // This is better suited to Gemini Business's deep Shadow DOM structure than MutationObserver
            this.#stopTableWatch = DOMToolkit.each(
                'table',
                (table) => {
                    this.#injectTableButton(table);
                },
                { shadow: true },
            );
        }

        /**
         * Convert table to Markdown         */
        tableToMarkdown(table) {
            const rows = table.querySelectorAll('tr');
            if (rows.length === 0) return '';

            const lines = [];
            let headerProcessed = false;

            const getCellContent = (cell) => {
                if (this.#settings.formulaCopyEnabled) {
                    const clone = cell.cloneNode(true);
                    clone.querySelectorAll('.math-block, .math-inline').forEach((mathEl) => {
                        const latex = mathEl.getAttribute('data-math');
                        if (latex) {
                            const isBlock = mathEl.classList.contains('math-block');
                            let replacement;
                            if (this.#settings.formulaDelimiterEnabled) {
                                replacement = isBlock ? `$$${latex}$$` : `$${latex}$`;
                            } else {
                                replacement = latex;
                            }
                            mathEl.replaceWith(document.createTextNode(replacement));
                        }
                    });
                    return clone.innerText?.trim().replace(/\|/g, '\\|').replace(/\n/g, ' ') || '';
                }
                return cell.innerText?.trim().replace(/\|/g, '\\|').replace(/\n/g, ' ') || '';
            };

            rows.forEach((row, rowIndex) => {
                const cells = row.querySelectorAll('th, td');
                const cellTexts = Array.from(cells).map(getCellContent);
                lines.push('| ' + cellTexts.join(' | ') + ' |');

                if (!headerProcessed && (row.querySelector('th') || rowIndex === 0)) {
                    const alignments = Array.from(cells).map((cell) => {
                        return cell.classList.contains('align-center') ? ':---:' : cell.classList.contains('align-right') ? '---:' : '---';
                    });
                    lines.push('| ' + alignments.join(' | ') + ' |');
                    headerProcessed = true;
                }
            });

            return lines.join('\n');
        }

        /**
         * Destroy table copy function*/
        destroyTableCopy() {
            this.#tableCopyInitialized = false;

            // Stop listening for DOMToolkit.each
            if (this.#stopTableWatch) {
                this.#stopTableWatch();
                this.#stopTableWatch = null;
            }

            const style = document.getElementById('gh-table-copy-style');
            if (style) style.remove();

            // Use DOMToolkit to clean elements in Shadow DOM
            DOMToolkit.query('.gh-table-copy-btn', { all: true, shadow: true })?.forEach((btn) => btn.remove());
            DOMToolkit.query('[data-gh-table-copy]', { all: true, shadow: true })?.forEach((el) => {
                delete el.dataset.ghTableCopy;
            });
            // Clean up added container class names
            DOMToolkit.query('.gh-table-container', { all: true, shadow: true })?.forEach((el) => {
                el.classList.remove('gh-table-container');
            });
        }
    }

    /**
     * Smart Enter Manager
     * Queue Enter key and auto-submit once image/attachment upload completes
     * Also manages floating scroll button and disclaimer hiding
     */
    class SmartEnterManager {
        constructor(helper) {
            this.helper = helper;
            this.siteAdapter = helper.siteAdapter;
            this.settings = helper.settings;
            this.enterQueued = false;
            this._pollInterval = null;
            this._retryInterval = null;
            this._observer = null;
        }

        init() {
            // Register keydown interceptor in capture phase
            document.addEventListener('keydown', (e) => this.handleKeyDown(e), true);
            // Register paste interceptor in capture phase
            document.addEventListener('paste', (e) => this.handlePaste(e), true);
        }

        start() {
            this.toggleDisclaimer();
            this.toggleScrollButton();

            // Observe DOM changes to dynamically re-apply features
            if (this._observer) this._observer.disconnect();
            this._observer = new MutationObserver(() => {
                this.toggleDisclaimer();
                this.toggleScrollButton();
            });
            this._observer.observe(document.documentElement, { childList: true, subtree: true });
        }

        stop() {
            if (this._observer) {
                this._observer.disconnect();
                this._observer = null;
            }
            if (this._pollInterval) clearInterval(this._pollInterval);
            if (this._retryInterval) clearInterval(this._retryInterval);
            const btn = document.getElementById('gem-scroll-btn');
            if (btn) btn.remove();
            const style = document.getElementById('gem-hide-style');
            if (style) style.remove();
        }

        isUploading() {
            // Standard uploader progress
            const area = document.querySelector('.xap-uploader-dropzone');
            if (area?.querySelector('.mdc-circular-progress--indeterminate, mat-progress-spinner, mat-spinner, [role="progressbar"]')) {
                return true;
            }

            // Image attachment not fully loaded
            const img = document.querySelector('img.gem-attachment-style-img, img[src^="blob:"]');
            if (img && img.naturalWidth === 0) {
                return true;
            }

            // Other attachment progress
            const progress = document.querySelector('gem-media-attachment [role="progressbar"], .xap-uploader-dropzone [role="progressbar"]');
            if (progress) {
                return true;
            }

            return false;
        }

        hasAttachment() {
            return !!document.querySelector('gem-media-attachment, .xap-uploader-dropzone img, .gem-attachment-style-img, [class*="attachment-"]');
        }

        findSubmitButton() {
            const selectors = this.siteAdapter.getSubmitButtonSelectors?.() || ['button[aria-label*="Send"]', 'button[aria-label*="Submit"]', '.send-button'];
            for (const sel of selectors) {
                const btn = document.querySelector(sel);
                if (btn) return btn;
            }
            return null;
        }

        findActualInputBox() {
            if (this.siteAdapter.textarea && this.siteAdapter.textarea.isConnected) {
                return this.siteAdapter.textarea;
            }
            return document.querySelector('div[contenteditable="true"]') ||
                   document.querySelector('.text-input-field_textarea-wrapper [contenteditable="true"]') ||
                   document.querySelector('textarea, .ProseMirror');
        }

        handlePaste(e) {
            if (!this.settings.tabSettings?.pasteFocusFix) return;

            const hasFiles = e.clipboardData && e.clipboardData.files && e.clipboardData.files.length > 0;
            if (hasFiles) {
                let attempts = 0;
                const focusInterval = setInterval(() => {
                    const chatBox = this.findActualInputBox();
                    if (chatBox) {
                        chatBox.focus();
                    }
                    attempts++;
                    if (attempts > 20) {
                        clearInterval(focusInterval);
                    }
                }, 50);
            } else {
                setTimeout(() => {
                    const chatBox = this.findActualInputBox();
                    if (chatBox) chatBox.focus();
                }, 50);
            }
        }

        handleKeyDown(e) {
            if (!this.settings.tabSettings?.smartEnter) return;
            if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey) return;

            const active = document.activeElement;
            const inInput = active && (
                active.tagName === 'TEXTAREA' ||
                active.getAttribute('contenteditable') === 'true' ||
                active.closest('[contenteditable="true"]') ||
                active.closest('.xap-uploader-dropzone')
            );

            if (!inInput) return;

            if (this.hasAttachment() && this.isUploading()) {
                e.preventDefault();
                e.stopPropagation();

                if (!this.enterQueued) {
                    this.enterQueued = true;
                    showToast('Queued submit (waiting for upload)...');
                    this.pollForUploadDone();
                }
            }
        }

        pollForUploadDone() {
            if (this._pollInterval) clearInterval(this._pollInterval);

            let elapsed = 0;
            this._pollInterval = setInterval(() => {
                elapsed += 100;
                if (!this.enterQueued) {
                    clearInterval(this._pollInterval);
                    return;
                }

                if (!this.isUploading()) {
                    clearInterval(this._pollInterval);
                    this.retrySubmit();
                    return;
                }

                if (elapsed > 30000) {
                    this.enterQueued = false;
                    clearInterval(this._pollInterval);
                    showToast('Upload timeout (queue canceled).');
                }
            }, 100);
        }

        retrySubmit() {
            if (this._retryInterval) clearInterval(this._retryInterval);

            let attempts = 0;
            this._retryInterval = setInterval(() => {
                attempts++;
                if (!this.enterQueued) {
                    clearInterval(this._retryInterval);
                    return;
                }

                const btn = this.findSubmitButton();
                if (btn && !btn.disabled && btn.offsetParent !== null) {
                    btn.click();
                    this.enterQueued = false;
                    clearInterval(this._retryInterval);
                    return;
                }

                if (attempts > 20) {
                    this.enterQueued = false;
                    clearInterval(this._retryInterval);
                    showToast('Could not auto-submit (submit button disabled).');
                }
            }, 150);
        }

        toggleDisclaimer() {
            const hide = this.settings.tabSettings?.hideDisclaimer;
            let style = document.getElementById('gem-hide-style');
            if (hide) {
                if (!style) {
                    style = document.createElement('style');
                    style.id = 'gem-hide-style';
                    style.textContent = `p[data-test-id="disclaimer"] { display: none !important; }`;
                    document.head.appendChild(style);
                }
            } else {
                if (style) style.remove();
            }
        }

        toggleScrollButton() {
            const show = this.settings.tabSettings?.showScrollBtn;
            const btn = document.getElementById('gem-scroll-btn');
            if (show) {
                if (!btn) this.addScrollButton();
            } else {
                if (btn) btn.remove();
            }
        }

        addScrollButton() {
            if (document.getElementById('gem-scroll-btn')) return;
            const btn = document.createElement('button');
            btn.id = 'gem-scroll-btn';
            btn.textContent = '▼';
            btn.title = 'Scroll to bottom';
            btn.addEventListener('click', () => {
                const containers = document.querySelectorAll('*');
                for (const el of containers) {
                    if (el.scrollHeight > el.clientHeight + 10) {
                        el.scrollTop = el.scrollHeight;
                    }
                }
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
            });
            document.body.appendChild(btn);
        }
    }

    /**
     * Gemini assistant core class     * Manage prompts, settings and UI interface     */
    class GeminiHelper {
        constructor(siteRegistry) {
            this.prompts = this.loadPrompts();
            this.registry = siteRegistry;
            // Keep a siteAdapter reference for compatibility with older code, pointing to the current matching site
            this.siteAdapter = siteRegistry.getCurrent();
            this.selectedPrompt = null;
            this.isScrolling = false; // scroll state lock
            this.lang = detectLanguage(); // Current language
            this.i18n = I18N[this.lang]; // Current language text
            this.settingsManager = new SettingsManager();
            this.settings = this.loadSettings(); // Load settings
            this.copyManager = new CopyManager(this.settings); // Replication Manager

            // Restore saved theme preference if exists
            if (this.settings.themeMode) {
                this.applyTheme(this.settings.themeMode);
            }

            // Initialize panel collapse state according to settings (default display panel -> !collapsed)
            this.isCollapsed = !this.settings.defaultPanelState;

            // Initialize the current Tab: give priority to the first Tab set
            this.currentTab = this.settings.tabOrder && this.settings.tabOrder.length > 0 ? this.settings.tabOrder[0] : 'prompts';

            // Bottom line: If the first Tab is disabled, fall back to the safe tab
            const isOutlineDisabled = this.currentTab === 'outline' && !this.settings.outline?.enabled;
            const isPromptsDisabled = this.currentTab === 'prompts' && !this.settings.prompts?.enabled;

            if (isOutlineDisabled || isPromptsDisabled) {
                // Try to find an available tab
                const availableTab = this.settings.tabOrder.find((t) => {
                    if (t === 'outline') return this.settings.outline?.enabled;
                    if (t === 'prompts') return this.settings.prompts?.enabled;
                    return true; // settings always enabled
                });
                this.currentTab = availableTab || 'settings';
            }

            // Initialize core functionality manager
            this.scrollManager = new ScrollManager(this.siteAdapter);
            this.readingProgressManager = new ReadingProgressManager(this.settings, this.scrollManager, (k) => this.t(k));
            this.anchorManager = new AnchorManager(this.scrollManager, (k) => this.t(k));
            this.historyLoader = new HistoryLoader(this.scrollManager, (k) => this.t(k));

            // Bind anchor point state changes update UI
            this.anchorManager.bindUI((hasAnchor) => this.updateAnchorButtonState(hasAnchor));

            // Initialize the scroll lock manager
            this.scrollLockManager = new ScrollLockManager(this.siteAdapter);
            // Initialize the state according to the setting, provided that the current site supports
            if (this.settings.preventAutoScroll && this.siteAdapter.supportsScrollLock()) {
                this.scrollLockManager.setEnabled(true);
            }

            this.outlineManager = null;
            this.markdownFixer = null; // Markdown bold fixer
            // edge adsorption state
            this.edgeSnapState = null; // null | 'left' | 'right'
            // Manual anchor position
            this.savedAnchorTop = null;
            // watermark remover
            this.watermarkRemover = new WatermarkRemover();
            if (this.settings.watermarkRemoval && this.siteAdapter instanceof GeminiAdapter) {
                this.watermarkRemover.start();
            }
            this.smartEnterManager = new SmartEnterManager(this);
            this.smartEnterManager.init();
            this.smartEnterManager.start();
            this.init();
        }

        // Get translated text
        t(key) {
            return this.i18n[key] || key;
        }

        loadPrompts() {
            const saved = GM_getValue('universal_prompts', null);
            if (!saved) {
                GM_setValue('universal_prompts', DEFAULT_PROMPTS);
                return DEFAULT_PROMPTS;
            }
            return saved;
        }

        savePrompts() {
            GM_setValue('universal_prompts', this.prompts);
        }

        // Load settings
        loadSettings() {
            return this.settingsManager.load(this.registry, this.siteAdapter);
        }

        // Save settings
        saveSettings() {
            this.settingsManager.save(this.settings, this.siteAdapter);
        }

        addPrompt(prompt) {
            prompt.id = 'custom_' + Date.now();
            this.prompts.push(prompt);
            this.savePrompts();
            this.refreshPromptList();
            this.refreshCategories();
        }

        updatePrompt(id, updatedPrompt) {
            const index = this.prompts.findIndex((p) => p.id === id);
            if (index !== -1) {
                this.prompts[index] = { ...this.prompts[index], ...updatedPrompt };
                this.savePrompts();
                this.refreshPromptList();
                this.refreshCategories();
            }
        }

        deletePrompt(id) {
            this.prompts = this.prompts.filter((p) => p.id !== id);
            this.savePrompts();
            this.refreshPromptList();
            this.refreshCategories();
        }

        getCategories() {
            const categories = new Set();
            this.prompts.forEach((p) => {
                if (p.category) categories.add(p.category);
            });
            return Array.from(categories);
        }

        init() {
            this.createStyles();
            this.createUI();
            this.monitorTheme();
            this.bindEvents();
            // Initialize the anchor point button state (there is no anchor point initially and should be grayed out)
            this.updateAnchorButtonState(false);
            this.siteAdapter.findTextarea();
            // For Gemini Business, depending on the setting determines whether to insert zero-width characters on initialization
            const currentSiteId = this.siteAdapter.getSiteId();
            const adapterOptions = {
                clearOnInit: this.siteAdapter instanceof GeminiBusinessAdapter ? this.settings.clearTextareaOnSend : false,
                modelLockConfig: this.settings.modelLockConfig[currentSiteId], // Pass the configuration of the current site
            };
            // Bind new conversation listener (click button or shortcut key)
            this.siteAdapter.bindNewChatListeners(() => {
                console.log('Gemini Helper: New chat detected, re-initializing...');
                // Reapply the configuration using the settings currently in memory (no reloading required)
                const currentSiteId = this.siteAdapter.getSiteId();
                const adapterOptions = {
                    clearOnInit: this.siteAdapter instanceof GeminiBusinessAdapter ? this.settings.clearTextareaOnSend : false,
                    modelLockConfig: this.settings.modelLockConfig[currentSiteId],
                };
                this.siteAdapter.afterPropertiesSet(adapterOptions);
                // Reapply scroll lock state
                if (this.scrollLockManager) {
                    this.scrollLockManager.siteAdapter = this.siteAdapter; // Make sure the adapter is updated
                    this.scrollLockManager.setEnabled(this.settings.preventAutoScroll);
                }

                // Reapply width styles (prevent page reset)
                if (this.widthStyleManager) {
                    this.widthStyleManager.apply();
                }
            });

            this.siteAdapter.afterPropertiesSet(adapterOptions);
            // Perform anchor recovery and cleanup on initialization
            if (this.settings.readingHistory.persistence) {
                // Delay triggering to ensure page load is complete
                setTimeout(() => {
                    this.restoreReadingProgress();
                    this.cleanupReadingHistory();
                }, 2000);
            }

            // Create and apply page width styles
            this.widthStyleManager = new WidthStyleManager(this.siteAdapter, this.settings.pageWidth);
            this.widthStyleManager.apply();

            // Initialize the tab rename manager
            this.tabRenameManager = new TabRenameManager(this.siteAdapter, this.settings, (key) => this.t(key));
            if (this.settings.tabSettings?.autoRenameTab) {
                this.tabRenameManager.start();
            }

            // Initialization Markdown bold fix (only required for Gemini regular version)
            const isStandardGemini = this.siteAdapter instanceof GeminiAdapter;
            const mdFixSettings = GM_getValue(SETTING_KEYS.MARKDOWN_FIX, DEFAULT_MARKDOWN_FIX_SETTINGS);
            if (isStandardGemini && mdFixSettings.enabled) {
                this.markdownFixer = new MarkdownFixer();
                this.markdownFixer.start();
            }

            // Initialization formula double-click copy function (only Gemini regular version, and the setting is turned on)
            // Enabled by default (when used for the first time)
            if (isStandardGemini) {
                if (this.settings.formulaCopyEnabled === undefined) {
                    this.settings.formulaCopyEnabled = true;
                    this.saveSettings();
                }
                if (this.settings.formulaDelimiterEnabled === undefined) {
                    this.settings.formulaDelimiterEnabled = true;
                    this.saveSettings();
                }
                if (this.settings.formulaCopyEnabled) {
                    this.copyManager.initFormulaCopy();
                }
            }

            // Initialize table copy function (common function, supported by both versions)
            // Enabled by default (when used for the first time)
            if (this.settings.tableCopyEnabled === undefined) {
                this.settings.tableCopyEnabled = true;
                this.saveSettings();
            }
            if (this.settings.tableCopyEnabled) {
                this.copyManager.initTableCopy();
            }

            // Listen to custom outline automatic refresh events
            window.addEventListener('gemini-helper-outline-auto-refresh', () => {
                this.refreshOutline();
            });

            // If the initial Tab is an outline, refresh the content as soon as possible (user experience)
            if (this.currentTab === 'outline') {
                setTimeout(() => this.refreshOutline(), 500);
            }

            // Delayed reinitialization of the current Tab function to ensure that the page is bound to the correct scroll container when it is fully ready
            // Note: StopSyncScroll must first clear the old handler, otherwise startSyncScroll will short-circuit and return
            setTimeout(() => {
                if (this.currentTab === 'outline' && this.outlineManager) {
                    this.outlineManager.stopSyncScroll();
                }
                this.switchTab(this.currentTab);
            }, 1500);

            // SPA navigation listener: reinitialize outline and synchronized scrolling after switching sessions
            if (window.onurlchange === null) {
                window.addEventListener('urlchange', (e) => {
                    // Delay execution and wait for the new page DOM rendering to complete
                    setTimeout(() => {
                        if (this.currentTab === 'outline' && this.outlineManager) {
                            this.outlineManager.stopSyncScroll();
                            this.refreshOutline();
                            // Delay the start of synchronous scrolling again to ensure that the outline refresh is completed
                            setTimeout(() => {
                                if (this.outlineManager && this.settings.outline?.syncScroll) {
                                    this.outlineManager.startSyncScroll();
                                }
                            }, 500);
                        }
                    }, 1000);
                });
            }
        }

        createStyles() {
            const existingStyle = document.getElementById('gemini-helper-styles');
            if (existingStyle) existingStyle.remove();

            const colors = this.siteAdapter.getThemeColors();
            const gradient = `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)`;

            const style = document.createElement('style');
            style.id = 'gemini-helper-styles';
            style.textContent = `
                /* CSS Variables Definition (Global Scope) */
                :root {
                    --gh-bg: #ffffff;
                    --gh-bg-secondary: #f9fafb;
                    --gh-text: #1f2937;
                    --gh-text-secondary: #6b7280;
                    --gh-border: #e5e7eb;
                    --gh-hover: #f3f4f6;
                    --gh-shadow: 0 10px 40px rgba(0,0,0,0.15);
                    --gh-input-bg: #ffffff;
                    --gh-input-border: #d1d5db;
                    --gh-active-bg: #e5e7eb;
                    --gh-danger: #ef4444;
                    --gh-gradient: ${gradient};

                    /* Semantic Variables */
                    --gh-header-bg: ${gradient};
                    --gh-folder-bg-default: #e0f2fe;
                    --gh-folder-bg-expanded: #c7d2fe;
                    --gh-border-active: #6366f1;
                    --gh-tag-active-bg: ${colors.primary};
                    --gh-checkbox-bg: #4f46e5; /* Indigo 600 - Premium Light */

                    --gh-tag-active-bg: ${colors.primary};
            --gh-checkbox-bg: #4f46e5; /* Indigo 600 - Premium Light */

            /* Outline Highlight Colors (Light Mode) */
            --gh-outline-locate-bg: rgba(16, 185, 129, 0.25); /* Emerald 500 */
            --gh-outline-locate-border: #10b981;
            --gh-outline-locate-shadow: rgba(16, 185, 129, 0.5);
            --gh-outline-sync-bg: rgba(52, 211, 153, 0.10); /* Emerald 400 - Soft */
            --gh-outline-sync-border: #34d399;

            /* Folder Preset Colors */
                    --gh-folder-bg-0: #fef9e7;
                    --gh-folder-bg-1: #fdf2f8;
                    --gh-folder-bg-2: #eff6ff;
                    --gh-folder-bg-3: #ecfdf5;
                    --gh-folder-bg-4: #faf5ff;
                    --gh-folder-bg-5: #fefce8;
                    --gh-folder-bg-6: #ecfeff;
                    --gh-folder-bg-7: #fdf4ff;
                }

                body[data-gh-mode="dark"] {
                    --gh-bg: #1e1e1e;
                    --gh-bg-secondary: #0b0b0b;
                    --gh-text: #e3e3e3;
                    --gh-text-secondary: #a0a0a0;
                    --gh-border: #333333;
                    --gh-hover: #262626;
                    --gh-shadow: 0 10px 40px rgba(0,0,0,0.6);
                    --gh-input-bg: #262626;
                    --gh-input-border: #404040;
                    --gh-active-bg: #333333;

                    /* Dark Mode Semantic Overrides */
                    --gh-header-bg: #1e1e1e;
                    --gh-folder-bg-default: rgba(66, 133, 244, 0.15);
                    --gh-folder-bg-expanded: rgba(66, 133, 244, 0.3);
                    --gh-border-active: #818cf8;
                    --gh-tag-active-bg: rgba(66, 133, 244, 0.6);
                    --gh-checkbox-bg: #818cf8; /* Indigo 400 - Premium Dark */

                    --gh-tag-active-bg: rgba(66, 133, 244, 0.6);
            --gh-checkbox-bg: #818cf8; /* Indigo 400 - Premium Dark */

            /* Outline Highlight Colors (Dark Mode) */
            --gh-outline-locate-bg: rgba(52, 211, 153, 0.3); /* Emerald 400 */
            --gh-outline-locate-border: #34d399;
            --gh-outline-locate-shadow: rgba(52, 211, 153, 0.6);
            --gh-outline-sync-bg: rgba(16, 185, 129, 0.15); /* Emerald 500 - Soft */
            --gh-outline-sync-border: #10b981;

            /* Folder Preset Colors (Dark Mode Translucent) */
                    --gh-folder-bg-0: rgba(253, 224, 71, 0.15);
                    --gh-folder-bg-1: rgba(244, 114, 182, 0.15);
                    --gh-folder-bg-2: rgba(96, 165, 250, 0.15);
                    --gh-folder-bg-3: rgba(52, 211, 153, 0.15);
                    --gh-folder-bg-4: rgba(167, 139, 250, 0.15);
                    --gh-folder-bg-5: rgba(253, 224, 71, 0.1);
                    --gh-folder-bg-6: rgba(34, 211, 238, 0.15);
                    --gh-folder-bg-7: rgba(232, 121, 249, 0.15);
                    --gh-folder-bg-6: rgba(34, 211, 238, 0.15);
                    --gh-folder-bg-7: rgba(232, 121, 249, 0.15);
                }

                /* Dark Mode Tab Overrides */
                body[data-gh-mode="dark"] .prompt-panel-tab {
                    border-top: 3px solid transparent;
                    border-bottom: 1px solid transparent;
                    margin-bottom: -1px;
                }
                body[data-gh-mode="dark"] .prompt-panel-tab.active {
                    border-top-color: var(--gh-tag-active-bg);
                    border-bottom-color: var(--gh-bg);
                    background: var(--gh-bg);
                }

                /* Migration notification style */
                .gh-migration-notice {
                    background: #fff7ed; border-bottom: 1px solid #fed7aa; color: #9a3412;
                    padding: 10px 14px; font-size: 13px; line-height: 1.5;
                    display: flex; align-items: start; gap: 8px;
                    animation: fadeIn 0.3s;
                    flex-shrink: 0;
                }
                body[data-gh-mode="dark"] .gh-migration-notice {
                    background: rgba(67, 20, 7, 0.5); border-bottom-color: #7c2d12; color: #ffedd5;
                }
                .gh-notice-content { flex: 1; }
                .gh-notice-link { color: #ea580c; text-decoration: underline; font-weight: 600; margin-left: 4px; }
                body[data-gh-mode="dark"] .gh-notice-link { color: #fb923c; }
                .gh-notice-close {
                    cursor: pointer; opacity: 0.6; font-size: 18px; line-height: 1;
                    background: none; border: none; padding: 0 4px; color: inherit;
                    width: 20px; height: 20px; display: flex; align-items: center; justify-content: center;
                }
                .gh-notice-close:hover { opacity: 1; background: rgba(0,0,0,0.05); border-radius: 4px; }

                /* Main panel style */
                #gemini-helper-panel {
                    position: fixed;
                    top: 50%;
                    right: 20px;
                    transform: translateY(-50%);
                    width: 320px;
                    height: 80vh;
                    min-height: 600px;
                    background: var(--gh-bg, white);
                    border-radius: 12px;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.15);
                    z-index: 999999;
                    display: flex;
                    flex-direction: column;
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                    transition: box-shadow 0.3s ease, border-color 0.3s ease;
                    border: 1px solid var(--gh-border, #e0e0e0);
                }
                #gemini-helper-panel.collapsed { display: none; }
                .prompt-panel-header {
                    padding: 12px 14px;
                    background: var(--gh-header-bg);
                    color: white;
                    border-radius: 12px 12px 0 0;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    cursor: move;
                    user-select: none;
                }
                .prompt-panel-title { font-size: 15px; font-weight: 600; display: flex; align-items: center; gap: 6px; white-space: nowrap; flex-shrink: 0; }
                .site-indicator { font-size: 10px; padding: 2px 5px; background: rgba(255,255,255,0.2); border-radius: 4px; margin-left: 4px; white-space: nowrap; }
                .prompt-panel-controls { display: flex; gap: 4px; align-items: center; }
                .prompt-panel-btn {
                    background: rgba(255,255,255,0.2); border: none; color: white; width: 28px; height: 28px;
                    border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;
                    transition: all 0.2s; font-size: 14px;
                }
                .prompt-panel-btn:hover { background: rgba(255,255,255,0.3); transform: scale(1.1); }
                .prompt-search-bar { padding: 12px; border-bottom: 1px solid var(--gh-border, #e5e7eb); background: var(--gh-bg-secondary, #f9fafb); }
                .prompt-search-input {
                    width: 100%; padding: 8px 12px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 8px; font-size: 14px;
                    transition: all 0.2s; box-sizing: border-box;
                    background: var(--gh-input-bg, #ffffff); color: var(--gh-text, #1f2937);
                }
                .prompt-search-input:focus { outline: none; border-color: ${colors.primary}; }
                .prompt-categories { padding: 8px 12px; display: flex; gap: 6px; flex-wrap: wrap; background: var(--gh-bg, white); border-bottom: 1px solid var(--gh-border, #e5e7eb); }
                .category-tag {
                    padding: 4px 10px; background: var(--gh-hover, #f3f4f6); border-radius: 12px; font-size: 12px; color: #4b5563;
                    cursor: pointer; transition: all 0.2s; border: 1px solid transparent;
                }
                .category-tag:hover { background: var(--gh-border, #e5e7eb); }
                .category-tag.active {
                    background: var(--gh-tag-active-bg); color: white; border-color: var(--gh-tag-active-bg);
                }
                .prompt-list { flex: 1; overflow-y: auto; padding: 8px; }
                .prompt-item {
                    background: var(--gh-bg, white); border: 1px solid var(--gh-border, #e5e7eb); border-radius: 8px; padding: 12px; margin-bottom: 8px;
                    cursor: pointer; transition: all 0.2s; position: relative;
                }
                .prompt-item:hover {
                    border-color: ${colors.primary};
                    box-shadow: 0 4px 12px rgba(66,133,244,0.15);
                    transform: translateY(-2px);
                }
                .prompt-item.selected {
                    background: linear-gradient(135deg, #e8f0fe 0%, #f1f8e9 100%);
                    border-color: ${colors.primary};
                }
                body[data-gh-mode="dark"] .prompt-item.selected {
                    background: linear-gradient(135deg, rgba(66, 133, 244, 0.25) 0%, rgba(52, 211, 153, 0.15) 100%);
                    border-color: ${colors.primary};
                }
                .prompt-item-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
                .prompt-item-title { font-weight: 600; font-size: 14px; color: var(--gh-text, #1f2937); flex: 1; }
                .prompt-item-category { font-size: 11px; padding: 2px 6px; background: var(--gh-hover, #f3f4f6); border-radius: 4px; color: var(--gh-text-secondary, #6b7280); }
                .prompt-item-content { font-size: 13px; color: var(--gh-text-secondary, #6b7280); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
                .prompt-item-actions { position: absolute; top: 8px; right: 8px; display: none; gap: 4px; }
                .prompt-item:hover .prompt-item-actions { display: flex; }
                .prompt-action-btn {
                    width: 24px; height: 24px; border: none; background: var(--gh-bg, white); border-radius: 4px; cursor: pointer;
                    display: flex; align-items: center; justify-content: center; transition: all 0.2s;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1); font-size: 12px;
                }
                .prompt-action-btn:hover { background: var(--gh-hover, #f3f4f6); transform: scale(1.1); }
                .prompt-item.dragging { opacity: 0.5; }
                .add-prompt-btn {
                    margin: 12px; padding: 10px; background: var(--gh-header-bg);
                    color: white; border: 1px solid rgba(255,255,255,0.2); border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer;
                    transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 6px;
                }
                .add-prompt-btn:hover { transform: translateY(-2px); }
                /* modal box */
                .prompt-modal {
                    position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5);
                    display: flex; align-items: center; justify-content: center; z-index: 1000000; animation: fadeIn 0.2s;
                }
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
                .prompt-modal-content {
                    background: var(--gh-bg, white); border-radius: 12px; width: 90%; max-width: 500px; padding: 24px; animation: slideUp 0.3s;
                }
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .prompt-modal-header { font-size: 18px; font-weight: 600; margin-bottom: 20px; color: var(--gh-text, #1f2937); }
                .prompt-form-group { margin-bottom: 16px; }
                .prompt-form-label { display: block; font-size: 14px; font-weight: 500; color: var(--gh-text, #374151); margin-bottom: 6px; }
                .prompt-form-input, .prompt-form-textarea {
                    width: 100%; padding: 8px 12px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 6px; font-size: 14px;
                    transition: all 0.2s; box-sizing: border-box;
                    background: var(--gh-input-bg, #ffffff); color: var(--gh-text, #1f2937);
                }
                .prompt-form-textarea { min-height: 100px; resize: vertical; font-family: inherit; }
                .prompt-form-input:focus, .prompt-form-textarea:focus { outline: none; border-color: ${colors.primary}; }
                .prompt-modal-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 24px; }
                .prompt-modal-btn { padding: 8px 16px; border-radius: 6px; font-size: 14px; font-weight: 500; cursor: pointer; border: none; }
                .prompt-modal-btn.primary { background: var(--gh-header-bg); color: white; border: 1px solid rgba(255,255,255,0.2); }
                .prompt-modal-btn.secondary { background: var(--gh-hover, #f3f4f6); color: #4b5563; }
                /* Selected prompt word display column */
                .selected-prompt-bar {
                    position: fixed; bottom: 120px; left: 50%; transform: translateX(-50%); /* The bottom is dynamically controlled by JS */
                    background: var(--gh-header-bg);
                    color: white; padding: 8px 16px; border-radius: 20px; font-size: 13px; display: none;
                    align-items: center; gap: 8px; box-shadow: 0 4px 12px rgba(66,133,244,0.3);
                    z-index: 999998; animation: slideInUp 0.3s;
                }
                @keyframes slideInUp { from { transform: translate(-50%, 20px); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }
                .selected-prompt-bar.show { display: flex; }
                .selected-prompt-text { max-width: 300px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .clear-prompt-btn {
                    background: rgba(255,255,255,0.2); border: none; color: white; width: 20px; height: 20px;
                    border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center;
                }
                .quick-prompt-btn {
                    width: 44px; height: 44px;
                    background: var(--gh-header-bg);
                    border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white;
                    font-size: 18px; cursor: pointer; box-shadow: 0 4px 12px rgba(66,133,244,0.3);
                    border: none; transition: transform 0.3s;
                }
                .quick-prompt-btn:hover { transform: scale(1.1); }
                /* Shortcut button group (unified side buttons) */
                .quick-btn-group {
                    position: fixed; right: 16px; top: 50%;
                    transform: translateY(-50%);
                    display: flex; flex-direction: column; gap: 8px;
                    z-index: 999997; transition: opacity 0.3s;
                }
                .quick-btn-group .quick-prompt-btn {
                    width: 40px; height: 40px; font-size: 16px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.15);
                }
                .quick-btn-group .quick-prompt-btn.panel-only {
                    display: none;
                }
                .quick-btn-group.collapsed .quick-prompt-btn.panel-only {
                    display: flex;
                }
                .quick-btn-group .quick-prompt-btn.panel-only.btn-disabled {
                    display: none !important;
                }
                .quick-btn-group .quick-prompt-btn.manual-anchor-btn.back-btn {
                    opacity: 0.4;
                    cursor: default;
                }
                .quick-btn-group .quick-prompt-btn.manual-anchor-btn.back-btn.has-anchor {
                    opacity: 1;
                    cursor: pointer;
                }
                .quick-btn-group .quick-prompt-btn.manual-anchor-btn.btn-disabled {
                    display: none !important;
                }
                .quick-btn-group .quick-prompt-btn.manual-anchor-btn.clear-btn:hover {
                    background: #ef4444 !important;
                }
                .quick-btn-group .divider {
                    width: 24px; height: 1px;
                    background: rgba(255,255,255,0.3);
                    margin: 2px auto;
                }
                .quick-btn-group .divider.panel-only {
                    display: none;
                }
                .quick-btn-group.collapsed .divider.panel-only {
                    display: block;
                }

                /* ========== Edge adsorption hidden function style ========== */
                #gemini-helper-panel.edge-snapped-left {
                    left: -310px !important;
                    right: auto !important;
                    transition: left 0.3s ease, opacity 0.3s ease;
                }
                #gemini-helper-panel.edge-snapped-left:hover,
                #gemini-helper-panel.edge-snapped-left.edge-peek {
                    left: 0 !important;
                }
                #gemini-helper-panel.edge-snapped-right {
                    right: -310px !important;
                    left: auto !important;
                    transition: right 0.3s ease, opacity 0.3s ease;
                }
                #gemini-helper-panel.edge-snapped-right:hover,
                #gemini-helper-panel.edge-snapped-right.edge-peek {
                    right: 0 !important;
                }
                .edge-snap-trigger {
                    position: fixed;
                    top: 50%;
                    transform: translateY(-50%);
                    width: 12px;
                    height: 80px;
                    background: var(--gh-header-bg);
                    border-radius: 0 8px 8px 0;
                    cursor: pointer;
                    z-index: 999998;
                    display: none;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 2px 0 8px rgba(0,0,0,0.15);
                    transition: width 0.2s ease;
                }
                .edge-snap-trigger.left {
                    left: 0;
                    border-radius: 0 8px 8px 0;
                }
                .edge-snap-trigger.right {
                    right: 0;
                    border-radius: 8px 0 0 8px;
                    box-shadow: -2px 0 8px rgba(0,0,0,0.15);
                }
                .edge-snap-trigger:hover {
                    width: 16px;
                }
                .edge-snap-trigger.visible {
                    display: flex;
                }
                .edge-snap-trigger::after {
                    content: '';
                    width: 4px;
                    height: 30px;
                    background: rgba(255,255,255,0.5);
                    border-radius: 2px;
                }


                /* Anchor mark - small mark on the side */
                .manual-anchor-marker {
                    position: absolute;
                    left: 0;
                    width: 4px;
                    height: 24px;
                    background: var(--gh-header-bg);
                    border-radius: 0 4px 4px 0;
                    z-index: 999;
                    pointer-events: none;
                    box-shadow: 2px 0 4px rgba(0,0,0,0.1);
                }
                .manual-anchor-marker::before {
                    content: '📍';
                    position: absolute;
                    left: 8px;
                    top: 2px;
                    font-size: 14px;
                }

                .hidden { display: none !important; }
                .outline-hidden { display: none !important; }
                .gemini-toast {
                    position: fixed !important; top: 32px !important; left: 50% !important; transform: translateX(-50%) !important;
                    background: var(--gh-header-bg); /* Brand gradient color -> Dynamic theme color */
                    color: white; /* Gradient background is usually darker with white text */
                    padding: 10px 24px; border-radius: 9999px; font-size: 14px; font-weight: 500;
                    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.2);
                    z-index: 1000001 !important; animation: toastSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                    border: 1px solid rgba(255, 255, 255, 0.15); /* Add a little white inner stroke to enhance the sense of sophistication */
                    display: flex; align-items: center; justify-content: center; gap: 8px;
                    pointer-events: none;
                }
                @keyframes toastSlideIn {
                    from { transform: translate(-50%, -20px) scale(0.95); opacity: 0; }
                    to { transform: translate(-50%, 0) scale(1); opacity: 1; }
                }
                /* Theme Toggle Animation (View Transitions API) */
                ::view-transition-old(root),
                ::view-transition-new(root) {
                    animation: none;
                    mix-blend-mode: normal;
                }
                ::view-transition-old(root) {
                    z-index: 1;
                }
                ::view-transition-new(root) {
                    z-index: 9999;
                }
                .dark-theme::view-transition-old(root) {
                    z-index: 9999;
                }
                .dark-theme::view-transition-new(root) {
                    z-index: 1;
                }
                @keyframes themeReveal {
                    from { clip-path: circle(0% at var(--theme-x, 95%) var(--theme-y, 5%)); }
                    to { clip-path: circle(150% at var(--theme-x, 95%) var(--theme-y, 5%)); }
                }
                @keyframes themeShrink {
                    from { clip-path: circle(150% at var(--theme-x, 95%) var(--theme-y, 5%)); }
                    to { clip-path: circle(0% at var(--theme-x, 95%) var(--theme-y, 5%)); }
                }
                /* Quick jump button group (in panel) */
                .scroll-nav-container {
                    display: flex; gap: 8px; padding: 10px 16px; border-top: 1px solid var(--gh-border, #e5e7eb);
                    background: var(--gh-bg-secondary);
                    border-radius: 0 0 12px 12px; justify-content: center;
                }
                .scroll-nav-btn {
                    flex: 1; max-width: 120px; height: 32px; border-radius: 8px; border: none; cursor: pointer;
                    display: flex; align-items: center; justify-content: center; font-size: 14px; color: white; gap: 4px;
                    background: var(--gh-header-bg);
                    box-shadow: 0 2px 6px rgba(0,0,0,0.15); transition: transform 0.2s, box-shadow 0.2s;
                }
                .scroll-nav-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.2); }
                .scroll-nav-btn.icon-only {
                    flex: 0 0 32px; width: 32px; border-radius: 50%; padding: 0;
                }
                .scroll-nav-btn.icon-only span {
                    display: inline-block; transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
                }
                .scroll-nav-btn.icon-only:hover span {
                    transform: rotate(360deg) scale(1.2);
                }

                /* ========== Session panel style ========== */
                .conversations-content {
                    display: flex; flex-direction: column; flex: 1; min-height: 200px;
                    overflow-x: hidden; /* Hide horizontal scroll bar */
                }
                .conversations-toolbar {
                    display: flex; gap: 6px; padding: 10px 12px; border-bottom: 1px solid var(--gh-border, #e5e7eb); flex-shrink: 0;
                }
                .conversations-toolbar-btn {
                    padding: 5px 8px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 6px; background: var(--gh-bg-secondary, #f9fafb);
                    font-size: 13px; color: var(--gh-text, #374151); cursor: pointer; transition: all 0.2s;
                    display: flex; align-items: center; justify-content: center;
                    min-width: 32px; height: 32px; flex-shrink: 0;
                }
                .conversations-toolbar-btn svg { width: 16px; height: 16px; }
                .conversations-toolbar-btn:hover { background: var(--gh-hover, #f3f4f6); border-color: #9ca3af; }
                .conversations-toolbar-btn.batch-mode.active { background: var(--gh-border-active); color: white; border-color: var(--gh-border-active); }
                .conversations-toolbar-btn:disabled { opacity: 0.6; cursor: wait; }
                .conversations-folder-select {
                    padding: 5px 8px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 6px;
                    background: var(--gh-bg-secondary, #f9fafb); font-size: 13px; color: var(--gh-text, #374151); cursor: pointer;
                    flex: 1; min-width: 80px; height: 32px;
                }
                .conversations-folder-select:focus { outline: none; border-color: var(--gh-border-active); }
                .conversations-folder-list {
                    flex: 1; overflow-y: auto; padding: 8px;
                    scrollbar-width: none; /* Firefox */
                    -ms-overflow-style: none; /* IE/Edge */
                }
                .conversations-folder-list::-webkit-scrollbar { display: none; } /* Chrome */
                .conversations-folder-item {
                    display: flex; align-items: center; justify-content: space-between;
                    padding: 10px 12px; margin-bottom: 4px; border-radius: 8px;
                    background: var(--gh-bg-secondary, #f9fafb); cursor: pointer; transition: all 0.2s;
                    flex-wrap: wrap; /* Line breaks allowed, session list below */
                }
                .conversations-folder-item:hover { background: var(--gh-hover, #f3f4f6); }
                .conversations-folder-item.default { background: var(--gh-folder-bg-default); }
                .conversations-folder-item.expanded {
                    background: var(--gh-folder-bg-expanded) !important; /* darker purple blue */
                    border: 2px solid var(--gh-border-active); /* Obvious borders */
                    box-shadow: 0 2px 8px rgba(99, 102, 241, 0.25);
                    border-radius: 8px 8px 0 0; /* Rounded corners at the top when expanded */
                }
                .conversations-folder-info {
                    display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0;
                    position: relative; /* Provides a reference for absolutely positioned arrows */
                }
                .conversations-folder-icon {
                    font-size: 18px; width: 24px; height: 24px;
                    display: flex; align-items: center; justify-content: center;
                    line-height: 1; flex-shrink: 0;
                }
                .conversations-folder-name {
                    font-size: 14px; font-weight: 500; color: var(--gh-text, #1f2937);
                    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
                    user-select: none; /* Disable selection */
                }
                .conversations-folder-count { font-size: 12px; color: var(--gh-text-secondary, #6b7280); flex-shrink: 0; user-select: none; }
                .conversations-folder-menu-btn {
                    width: 24px; height: 24px; border: none; background: transparent;
                    color: var(--gh-text-secondary, #6b7280); cursor: pointer; border-radius: 4px; font-size: 14px;
                }
                .conversations-folder-menu-btn:hover { background: var(--gh-border, #e5e7eb); }
                .conversations-folder-controls {
                    display: flex; align-items: center; gap: 4px; flex-shrink: 0;
                }
                .conversations-folder-order-btns {
                    position: absolute; right: 0; top: 50%; transform: translateY(-50%);
                    display: flex; align-items: center; gap: 2px;
                    opacity: 0; transition: opacity 0.2s;
                    background: linear-gradient(to right, transparent, currentColor 8px); /* gradient mask */
                    background: inherit; padding-left: 8px;
                }
                .conversations-folder-item:hover .conversations-folder-order-btns {
                    opacity: 1;
                }
                .conversations-folder-order-btn {
                    width: 20px; height: 20px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 4px;
                    background: var(--gh-bg, white); color: var(--gh-text-secondary, #6b7280); cursor: pointer; font-size: 11px;
                    display: flex; align-items: center; justify-content: center;
                    transition: all 0.15s;
                }
                .conversations-folder-order-btn:hover:not(:disabled) {
                    background: var(--gh-hover, #f3f4f6); border-color: #9ca3af; color: var(--gh-text, #374151);
                }
                .conversations-folder-order-btn:disabled {
                    opacity: 0.3; cursor: default;
                }
                .conversations-folder-menu {
                    background: var(--gh-bg, white); border: 1px solid var(--gh-border, #e5e7eb); border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 1000002; padding: 4px;
                    min-width: 100px;
                }
                .conversations-folder-menu button {
                    display: block; width: 100%; padding: 8px 12px; border: none; background: none;
                    text-align: left; font-size: 13px; color: var(--gh-text, #374151); cursor: pointer; border-radius: 4px;
                }
                .conversations-folder-menu button:hover { background: var(--gh-hover, #f3f4f6); }
                .conversations-empty {
                    text-align: center; padding: 40px 20px; color: #9ca3af; font-size: 14px;
                }

                /* Search bar style */
                .conversations-search-bar {
                    padding: 8px 12px;
                    border-bottom: 1px solid var(--gh-border, #e5e7eb);
                    background: var(--gh-bg-secondary, #f9fafb);
                }
                .conversations-search-wrapper {
                    display: flex;
                    align-items: center;
                    gap: 0;
                    position: relative; /* For dropdown menu */
                }
                /* Has Filter State: Remove Tag Btn Radius */
                .conversations-search-wrapper.has-filter .conversations-tag-search-btn {
                    border-radius: 0;
                    border-right: none;
                }

                .conversations-search-input-group {
                    flex: 1;
                    position: relative;
                    height: 36px;
                    min-width: 0;
                }
                .conversations-search-input {
                    width: 100%;
                    height: 100%;
                    padding: 0 12px; /* Symmetric padding */
                    border: 1px solid var(--gh-input-border, #d1d5db);
                    border-radius: 8px 0 0 8px;
                    font-size: 14px;
                    box-sizing: border-box;
                    transition: all 0.2s;
                    background: var(--gh-input-bg, #ffffff); color: var(--gh-text, #1f2937);
                }
                .conversations-search-input:focus {
                    outline: none;
                    border-color: var(--gh-border-active);
                    z-index: 1;
                    position: relative;
                }

                /* Pin Button */
                .conversations-pin-filter-btn {
                    cursor: pointer; width: 36px; height: 36px; color: #9ca3af; font-size: 14px;
                    display: flex; align-items: center; justify-content: center;
                    border: 1px solid var(--gh-input-border, #d1d5db); border-left: none;
                    background: var(--gh-bg, white); box-sizing: border-box; transition: all 0.2s;
                }
                .conversations-pin-filter-btn:hover { background: var(--gh-hover, #f3f4f6); color: var(--gh-text, #374151); }
                .conversations-pin-filter-btn.active {
                    color: var(--gh-border-active); background: var(--gh-folder-bg-default);
                    box-shadow: inset 0 0 0 1px #818cf8;
                }

                .conversations-result-bar {
                    text-align: center;
                    padding: 6px;
                    color: #3b82f6;
                    font-size: 13px;
                    background: #eff6ff;
                    display: none;
                }
                .conversations-result-bar.visible { display: block; }

                /* label style */
                .conversations-tag {
                    display: inline-block; padding: 2px 6px; border-radius: 4px;
                    font-size: 11px; margin-right: 4px; margin-top: 4px;
                    color: white; background-color: #9ca3af; line-height: 1.2;
                    /* Fix 1: Max width and overflow */
                    max-width: 80px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle;
                }
                .conversations-tag-list {
                    margin-top: 2px; display: flex; flex-wrap: wrap; gap: 4px; border-top: 1px dashed #eee; padding-top: 2px;
                }
                .conversations-tag-list:empty { display: none; }

                /* Tag filter button */
                .conversations-tag-search-btn {
                    cursor: pointer; width: 36px; height: 36px; color: #9ca3af; font-size: 14px;
                    display: flex; align-items: center; justify-content: center;
                    border: 1px solid var(--gh-input-border, #d1d5db); border-left: none; border-radius: 0; /* Always 0 radius/square */
                    background: var(--gh-bg, white); box-sizing: border-box; transition: all 0.2s;
                }
                .conversations-tag-search-btn:hover { background: var(--gh-hover, #f3f4f6); color: var(--gh-text, #374151); }
                .conversations-tag-search-btn.active {
                    color: var(--gh-border-active); background: var(--gh-folder-bg-default);
                    box-shadow: inset 0 0 0 1px #818cf8; /* Fix 7: Distinct active border/shadow */
                }
                .conversations-tag-search-btn.empty { opacity: 0.5; }

                /* Clear Button - Restyled at far right */
                .conversations-search-clear {
                    cursor: pointer; width: 36px; height: 36px; color: #9ca3af; font-size: 18px;
                    display: flex; align-items: center; justify-content: center;
                    border: 1px solid var(--gh-input-border, #d1d5db); border-left: none; border-radius: 0 8px 8px 0;
                    background: var(--gh-bg, white); box-sizing: border-box; transition: all 0.2s;
                    user-select: none;
                }
                .conversations-search-clear:hover { background: #fef2f2; color: #ef4444; }
                .conversations-search-clear.disabled {
                    opacity: 0.3; cursor: default; background: var(--gh-bg-secondary, #f9fafb); pointer-events: none;
                }

                /* Removed old inner clear button styles */

                /* Tag filter menu */
                .conversations-tag-filter-menu {
                    position: absolute;
                    top: calc(100% + 4px);
                    right: 0;
                    width: 200px;
                    background: var(--gh-bg, white);
                    border: 1px solid var(--gh-border, #e5e7eb);
                    border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    z-index: 1000;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    animation: fadeIn 0.2s;
                }
                .conversations-tag-filter-list {
                    overflow-y: auto; flex: 1; padding: 4px; display: flex; flex-direction: column; gap: 2px;
                }
                .conversations-tag-filter-footer {
                    padding: 4px; border-top: 1px solid #eee; background: var(--gh-bg-secondary, #f9fafb); flex-shrink: 0;
                }
                .conversations-tag-filter-item {
                    display: flex; align-items: center; gap: 8px; padding: 8px;
                    cursor: pointer; border-radius: 6px; font-size: 13px; color: var(--gh-text, #374151);
                    /* Fix overflow */
                    width: 100%; box-sizing: border-box; overflow: hidden;
                }
                .conversations-tag-filter-item span:not(.conversations-tag-dot) {
                     white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1;
                }
                .conversations-tag-filter-item:hover { background: var(--gh-hover, #f3f4f6); }
                .conversations-tag-filter-item.selected { background: var(--gh-folder-bg-default); color: #2563eb; font-weight: 500; }

                /* Checkmark for selected */
                .conversations-tag-filter-item.selected::after {
                    content: '✓'; margin-left: auto; font-size: 14px; font-weight: bold;
                }

                /* Ensure dot doesn't stretch */
                .conversations-tag-dot {
                    width: 10px; height: 10px; border-radius: 50%; display: inline-block; flex-shrink: 0;
                    border: 1px solid rgba(0,0,0,0.05); /* Subtle border */
                }

                .conversations-tag-filter-divider { height: 1px; background: #eee; margin: 4px 0; flex-shrink: 0; }
                .conversations-tag-filter-action { color: var(--gh-border-active); font-weight: 500; justify-content: center; }

                /* Tag management pop-up window */
                .conversations-tag-manager-list {
                    max-height: 250px; overflow-y: auto; border: 1px solid var(--gh-border, #e5e7eb); border-radius: 4px; margin-bottom: 12px; padding: 4px;
                }
                .conversations-tag-manager-item {
                    display: flex; align-items: center; justify-content: space-between;
                    padding: 8px; border-bottom: 1px solid var(--gh-hover, #f3f4f6);
                }
                .conversations-tag-manager-item:last-child { border-bottom: none; }
                .conversations-tag-manager-item:hover { background: var(--gh-bg-secondary, #f9fafb); }
                .conversations-tag-preview {
                    padding: 2px 8px; border-radius: 4px; font-size: 12px; color: white;
                    /* Fix overflow */
                    max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle; display: inline-block;
                }
                .conversations-tag-actions { display: flex; gap: 4px; flex-shrink: 0; }
                .conversations-tag-btn {
                    width: 24px; height: 24px; border: none; background: transparent; cursor: pointer;
                    display: flex; align-items: center; justify-content: center; color: #9ca3af; border-radius: 4px; transition: all 0.2s;
                }
                .conversations-tag-btn:hover { background: var(--gh-border, #e5e7eb); color: var(--gh-text, #374151); }
                .conversations-tag-btn:hover { background: #fee2e2; color: #ef4444; }
                .conversations-tag-btn.edit:hover { background: #e0f2fe; color: #3b82f6; }

                /* color picker */
                .conversations-color-picker {
                    display: grid; grid-template-columns: repeat(10, 1fr); gap: 6px; margin: 12px 0;
                }
                .conversations-color-item {
                    width: 24px; height: 24px; border-radius: 4px; cursor: pointer;
                    border: 2px solid transparent; transition: transform 0.1s;
                }
                .conversations-color-item:hover { transform: scale(1.1); }
                .conversations-color-item.selected { border-color: var(--gh-text, #374151); transform: scale(1.1); box-shadow: 0 2px 4px rgba(0,0,0,0.2); }
                .conversations-result-bar {
                    text-align: center;
                    padding: 6px;
                    color: var(--gh-border-active);
                    font-size: 13px;
                    background: var(--gh-folder-bg-default);
                    border-radius: 4px;
                    margin-top: 8px;
                    display: none;
                }
                .conversations-result-bar.visible { display: block; }

                /* Session list style */
                .conversations-list {
                    width: calc(100% - 8px); /* Leave margins for highlighting */
                    margin-left: 4px;
                    margin-right: 4px;
                    padding: 8px;
                    background: var(--gh-bg-secondary);
                    border: 2px solid var(--gh-border-active);
                    border-top: none;
                    border-radius: 0 0 8px 8px;
                    margin-top: -4px; /* Visual connection with folder items */
                    margin-bottom: 4px;
                    max-height: 300px;
                    overflow-y: auto;
                    overflow-x: hidden;
                    scrollbar-width: none; /* Firefox */
                    -ms-overflow-style: none; /* IE/Edge */
                }
                .conversations-list::-webkit-scrollbar { display: none; } /* Chrome */
                .conversations-list-empty {
                    padding: 12px; color: #9ca3af; font-size: 13px; text-align: center;
                }
                .conversations-item {
                    display: flex; align-items: center;
                    padding: 8px 12px;
                    margin-bottom: 4px; /* Card Layout: Spacing */
                    border-radius: 6px; /* Card Layout: Radius */
                    background: var(--gh-bg, white);  /* Card Layout: White Background */
                    cursor: pointer;
                    transition: all 0.2s;
                    gap: 8px;
                    position: relative;
                    /* border-bottom removed for card style */
                }
                .conversations-item:hover {
                    background: var(--gh-hover, #f3f4f6); /* Slightly darker on hover */
                }
                /* Rounded Blue Bar on Hover */
                .conversations-item::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 50%;
                    transform: translateY(-50%) scaleY(0);
                    width: 4px;
                    height: 80%;
                    background-color: #428cf1;
                    border-radius: 0 4px 4px 0; /* Rounded corners on the right side, welted on the left side */
                    transition: transform 0.2s;
                }
                .conversations-item:hover::before {
                    transform: translateY(-50%) scaleY(1);
                }

                .conversations-item-title {
                    flex: 1;
                    min-width: 0;
                    font-size: 14px; color: var(--gh-text, #374151);
                    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
                }
                /* Tags Container */
                .conversations-tag-list {
                    display: flex; gap: 4px; border: none; padding: 0; margin: 0;
                    flex-shrink: 0;
                    max-width: 35%;
                    overflow: hidden;
                }
                .conversations-item-meta {
                    display: flex; align-items: center; gap: 8px; flex-shrink: 0;
                    margin-left: auto;
                }
                .conversations-item-time {
                    font-size: 11px; color: #9ca3af; flex-shrink: 0;
                }
                .conversations-item-menu-btn {
                    width: 20px; height: 20px; border: none; background: transparent;
                    color: #9ca3af; cursor: pointer; border-radius: 4px; font-size: 12px;
                    opacity: 0; transition: opacity 0.2s; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
                }
                .conversations-item:hover .conversations-item-menu-btn { opacity: 1; }
                .conversations-item-menu-btn:hover { background: var(--gh-border, #e5e7eb); color: var(--gh-text, #374151); }
                .conversations-item-menu {
                    background: var(--gh-bg, white); border: 1px solid var(--gh-border, #e5e7eb); border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 1000002; padding: 4px;
                    min-width: 120px;
                }
                .conversations-item-menu button {
                    display: block; width: 100%; padding: 8px 12px; border: none; background: none;
                    text-align: left; font-size: 13px; color: var(--gh-text, #374151); cursor: pointer; border-radius: 4px;
                }
                .conversations-item-menu button:hover { background: var(--gh-hover, #f3f4f6); }
                .conversations-item-menu button.danger { color: #dc2626; }
                .conversations-item-menu button.danger:hover { background: #fef2f2; }

                /* Positioning highlight animation */
                .conversations-item.locate-highlight {
                    background: var(--gh-outline-locate-bg) !important;
                    border: 2px solid var(--gh-outline-locate-border) !important;
                    border-radius: 6px;
                    box-shadow: inset 0 0 8px var(--gh-outline-locate-shadow);
                    animation: conversationsLocatePulse 0.6s ease-in-out 2;
                }
                @keyframes conversationsLocatePulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.01); }
                }

                /* Checkbox style */
                .conversations-folder-checkbox {
                    margin-right: 8px; width: 16px; height: 16px; cursor: pointer;
                    accent-color: var(--gh-checkbox-bg, #4f46e5); flex-shrink: 0;
                }
                .conversations-item-checkbox {
                    width: 16px; height: 16px; margin-right: 8px; cursor: pointer;
                    accent-color: var(--gh-checkbox-bg, #4f46e5); flex-shrink: 0;
                }

                /* Bottom batch operation bar */
                .conversations-batch-bar {
                    position: sticky; bottom: 0; left: 0; right: 0;
                    background: var(--gh-bg, white);
                    padding: 8px 12px; display: flex; align-items: center; justify-content: space-between;
                    border-radius: 8px; margin-top: 8px;
                    border: 1px solid var(--gh-border, #e5e7eb);
                    box-shadow: 0 -2px 10px rgba(0,0,0,0.05);
                }
                .conversations-batch-info {
                    color: var(--gh-text, #374151); font-size: 13px; font-weight: 500;
                }
                .conversations-batch-btns {
                    display: flex; gap: 8px;
                }
                .conversations-batch-btn {
                    padding: 4px 10px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 6px;
                    font-size: 12px; cursor: pointer; transition: all 0.2s;
                    background: var(--gh-hover, #f3f4f6); color: var(--gh-text, #374151);
                }
                .conversations-batch-btn:hover { background: var(--gh-border, #e5e7eb); border-color: #9ca3af; }
                .conversations-batch-btn.danger { background: #fee2e2; color: #dc2626; border-color: #fecaca; }
                .conversations-batch-btn.danger:hover { background: #fecaca; border-color: #f87171; }
                .conversations-batch-btn.cancel { background: transparent; border: none; color: var(--gh-text-secondary, #6b7280); }
                .conversations-batch-btn.cancel:hover { background: var(--gh-hover, #f3f4f6); color: var(--gh-text, #374151); border: none; }

                /* Session dialog style */
                .conversations-dialog-overlay {
                    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0,0,0,0.5); z-index: 1000003;
                    display: flex; align-items: center; justify-content: center;
                }
                .conversations-dialog {
                    background: var(--gh-bg, white); border-radius: 12px; padding: 20px; min-width: 320px;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                }
                .conversations-dialog-title {
                    font-size: 16px; font-weight: 600; color: var(--gh-text, #1f2937); margin-bottom: 16px;
                }
                .conversations-dialog-message {
                    font-size: 14px; color: #4b5563; margin-bottom: 20px; line-height: 1.5;
                    white-space: pre-line;
                }
                .conversations-dialog-section {
                    margin-bottom: 16px;
                }
                .conversations-dialog-section label {
                    display: block; font-size: 13px; color: var(--gh-text-secondary, #6b7280); margin-bottom: 8px;
                }
                .conversations-dialog-input {
                    width: 100%; padding: 10px 12px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 8px;
                    font-size: 14px; box-sizing: border-box;
                    background: var(--gh-input-bg, #ffffff); color: var(--gh-text, #1f2937);
                }
                .conversations-dialog-input:focus {
                    outline: none; border-color: #4285f4; box-shadow: 0 0 0 2px rgba(66,133,244,0.1);
                }
                .conversations-dialog-buttons {
                    display: flex; justify-content: flex-end; gap: 8px; margin-top: 20px;
                }
                .conversations-dialog-btn {
                    padding: 8px 16px; border-radius: 8px; font-size: 14px; cursor: pointer; transition: all 0.2s;
                }
                .conversations-dialog-btn.cancel {
                    border: 1px solid var(--gh-input-border, #d1d5db); background: var(--gh-bg, white); color: var(--gh-text, #374151);
                }
                .conversations-dialog-btn.cancel:hover { background: var(--gh-hover, #f3f4f6); }
                .conversations-dialog-btn.confirm {
                    border: 1px solid rgba(255,255,255,0.2); background: var(--gh-header-bg); color: white;
                }
                .conversations-dialog-btn.confirm:hover { opacity: 0.9; }

                /* Folder selection list */
                .conversations-folder-select-list {
                    max-height: 250px; overflow-y: auto; margin: 12px 0;
                }
                .conversations-folder-select-item {
                    padding: 12px 16px; border-radius: 8px; cursor: pointer;
                    transition: all 0.2s; font-size: 14px;
                }
                .conversations-folder-select-item:hover {
                    background: var(--gh-hover, #f3f4f6);
                }

                /* Emoji selector */
                .conversations-emoji-picker {
                    display: flex; flex-wrap: wrap; gap: 4px;
                }
                .conversations-emoji-btn {
                    width: 36px; height: 36px; border: 1px solid var(--gh-border, #e5e7eb); border-radius: 8px;
                    background: var(--gh-bg-secondary, #f9fafb); font-size: 18px; cursor: pointer; transition: all 0.2s;
                }
                .conversations-emoji-btn:hover { background: var(--gh-hover, #f3f4f6); border-color: var(--gh-input-border, #d1d5db); }
                .conversations-emoji-btn.selected {
                    background: #e0e7ff; border-color: #4285f4; box-shadow: 0 0 0 2px rgba(66,133,244,0.2);
                }

                /* Category management button */
                .category-manage-btn {
                    padding: 4px 8px; background: transparent; border: 1px dashed #9ca3af; border-radius: 12px;
                    font-size: 12px; color: var(--gh-text-secondary, #6b7280); cursor: pointer; transition: all 0.2s; margin-left: 4px;
                }
                .category-manage-btn:hover { background: var(--gh-hover, #f3f4f6); border-color: var(--gh-text-secondary, #6b7280); color: var(--gh-text, #374151); }
                /* Category management pop-up window */
                .category-modal-content { max-height: 400px; }
                .category-list { max-height: 280px; overflow-y: auto; margin: 16px 0; }
                .category-item {
                    display: flex; align-items: center; justify-content: space-between; padding: 12px 16px;
                    background: var(--gh-bg-secondary, #f9fafb); border-radius: 8px; margin-bottom: 8px; transition: all 0.2s;
                }
                .category-item:hover { background: var(--gh-hover, #f3f4f6); }
                .category-item-info { display: flex; align-items: center; gap: 12px; flex: 1; }
                .category-item-name { font-weight: 500; color: var(--gh-text, #1f2937); font-size: 14px; }
                .category-item-count { font-size: 12px; color: var(--gh-text-secondary, #6b7280); background: var(--gh-border, #e5e7eb); padding: 2px 8px; border-radius: 10px; }
                .category-item-actions { display: flex; gap: 8px; }
                .category-action-btn {
                    padding: 4px 10px; border-radius: 4px; font-size: 12px; cursor: pointer; border: none; transition: all 0.2s;
                }
                .category-action-btn.rename { background: #dbeafe; color: #1d4ed8; }
                .category-action-btn.rename:hover { background: #bfdbfe; }
                .category-action-btn.delete { background: #fee2e2; color: #dc2626; }
                .category-action-btn.delete:hover { background: #fecaca; }
                .category-empty { text-align: center; color: #9ca3af; padding: 40px 0; font-size: 14px; }
                /* Tab switching bar */
                .prompt-panel-tabs {
                    display: flex; background: var(--gh-bg-secondary, #f9fafb); border-bottom: 1px solid var(--gh-border, #e5e7eb);
                }
                .prompt-panel-tab {
                    flex: 1; padding: 10px 16px; background: transparent; border: none;
                    font-size: 13px; font-weight: 500; color: var(--gh-text-secondary, #6b7280); cursor: pointer;
                    transition: all 0.2s; border-bottom: 2px solid transparent;
                }
                .prompt-panel-tab:hover { color: var(--gh-text, #374151); background: var(--gh-hover, #f3f4f6); }
                .prompt-panel-tab.active {
                    color: ${colors.primary}; border-bottom-color: ${colors.primary}; background: var(--gh-bg, white);
                }
                /* Panel content area */
                .prompt-panel-content { display: flex; flex-direction: column; flex: 1; overflow: hidden; min-height: 280px; }
                .prompt-panel-content.hidden { display: none; }
                /* Set panel style - merge optimization */
                .settings-content { padding: 16px; overflow-y: auto; flex: 1; scrollbar-width: none; -ms-overflow-style: none; }
                .settings-content::-webkit-scrollbar { display: none; }
                .settings-section { margin-bottom: 24px; }
                .settings-section-title {
                    font-size: 12px; font-weight: 600; color: var(--gh-text-secondary, #6b7280); margin-bottom: 8px;
                    text-transform: uppercase; letter-spacing: 0.5px; padding-left: 4px; border-bottom: none;
                }
                .setting-item {
                    display: flex; justify-content: space-between; align-items: center;
                    padding: 12px; background: var(--gh-bg-secondary, #f9fafb); border-radius: 8px; margin-bottom: 8px;
                    border: 1px solid var(--gh-hover, #f3f4f6); transition: all 0.2s;
                }
                .setting-item:hover { border-color: linear-gradient(135deg, #4285f4 0%, #34a853 100%); background: var(--gh-bg, white); box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
                .setting-item-info { flex: 1; margin-right: 12px; min-width: 0; display: flex; flex-direction: column; justify-content: center; }
                .setting-item-label { font-size: 14px; font-weight: 500; color: var(--gh-text, #374151); margin-bottom: 2px; white-space: nowrap; }
                .setting-item-desc { font-size: 12px; color: #9ca3af; line-height: 1.3; }
                .setting-controls { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
                .setting-select {
                    padding: 6px 8px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 6px; font-size: 13px;
                    color: var(--gh-text, #374151); background: var(--gh-bg, white); outline: none; transition: all 0.2s; height: 32px; box-sizing: border-box;
                    min-width: 100px;
                }
                .setting-select:focus { border-color: #4285f4; box-shadow: 0 0 0 2px rgba(66,133,244,0.1); }
                .setting-toggle {
                    width: 44px; height: 24px; background: var(--gh-input-border, #d1d5db); border-radius: 12px; position: relative;
                    cursor: pointer; transition: all 0.3s; flex-shrink: 0;
                }
                .setting-toggle::after {
                    content: ''; position: absolute; top: 2px; left: 2px; width: 20px; height: 20px;
                    background: var(--gh-bg, white); border-radius: 50%; transition: all 0.3s; box-shadow: 0 1px 2px rgba(0,0,0,0.1);
                }
                .setting-toggle.active { background: #4285f4; } /* Default blue, will be overwritten by JS */
                .setting-toggle.active::after { left: 22px; }

                /* Outline panel style */
                .outline-content {
                    display: flex; flex-direction: column; flex: 1; min-height: 200px; user-select: none; overflow: hidden;
                }
                /* Outline pinned toolbar */
                .outline-fixed-toolbar {
                    padding: 10px 12px; background: var(--gh-bg-secondary, #f9fafb); border-bottom: 1px solid var(--gh-border, #e5e7eb);
                    flex-shrink: 0; display: flex; flex-direction: column; gap: 8px;
                }
                .outline-toolbar-row {
                    display: flex; align-items: center; gap: 4px;
                }
                .outline-toolbar-btn {
                    width: 26px; height: 26px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 6px;
                    background: var(--gh-bg, white); color: var(--gh-text-secondary, #6b7280); cursor: pointer; display: flex;
                    align-items: center; justify-content: center; font-size: 14px;
                    transition: all 0.2s; flex-shrink: 0;
                }
                .outline-toolbar-btn:hover { border-color: var(--gh-border-active); color: var(--gh-border-active); background: var(--gh-folder-bg-default); }
                .outline-toolbar-btn.active { border-color: var(--gh-tag-active-bg); color: white; background: var(--gh-tag-active-bg); }
                .outline-search-input {
                    flex: 1; height: 28px; padding: 0 10px; border: 1px solid var(--gh-input-border, #d1d5db); border-radius: 6px;
                    font-size: 13px; color: var(--gh-text, #374151); outline: none; transition: all 0.2s;
                    background: var(--gh-input-bg, #ffffff);
                }
                .outline-search-input:focus { border-color: var(--gh-border-active); box-shadow: 0 0 0 2px rgba(66,133,244,0.1); }
                .outline-search-input::placeholder { color: #9ca3af; }
                .outline-search-clear {
                    position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
                    width: 16px; height: 16px; border: none; background: var(--gh-input-border, #d1d5db); color: white;
                    border-radius: 50%; cursor: pointer; font-size: 10px; line-height: 16px; text-align: center;
                }
                .outline-search-clear:hover { background: #9ca3af; }
                .outline-search-wrapper { position: relative; flex: 1; display: flex; align-items: center; }

                /* Stealth mode: Hide Gemini Business settings menu (prevent flickering when switching themes) */
                body.gh-stealth-mode md-menu,
                body.gh-stealth-mode md-menu-surface,
                body.gh-stealth-mode .mat-menu-panel,
                body.gh-stealth-mode [role="menu"] {
                    opacity: 0 !important;
                    pointer-events: none !important;
                }
                .outline-search-result { font-size: 12px; color: var(--gh-text-secondary, #6b7280); margin-left: 8px; white-space: nowrap; }
                .outline-result-bar {
                    padding: 6px 12px; background: #eff6ff; color: #1d4ed8; font-size: 12px;
                    border-bottom: 1px solid #dbeafe; text-align: center; flex-shrink: 0;
                    transition: all 0.3s;
                }
                /* Level slider */
                .outline-level-slider-container {
                    display: flex; align-items: center; gap: 6px; width: 100%;
                }
                .outline-level-slider {
                    flex: 1; height: 4px; -webkit-appearance: none; appearance: none;
                    background: var(--gh-border, #e5e7eb); border-radius: 2px; outline: none; cursor: pointer;
                }
                .outline-level-slider::-webkit-slider-thumb {
                    -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%;
                    background: var(--gh-tag-active-bg); cursor: pointer; border: 2px solid var(--gh-bg);
                    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
                }
                .outline-level-slider::-moz-range-thumb {
                    width: 14px; height: 14px; border-radius: 50%;
                    background: var(--gh-tag-active-bg); cursor: pointer; border: 2px solid var(--gh-bg);
                    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
                }
                .outline-level-dots {
                    display: flex; justify-content: space-between; align-items: center;
                    position: relative; flex: 1; height: 24px;
                }
                .outline-level-dot {
                    width: 12px; height: 12px; border-radius: 50%; background: var(--gh-input-border, #d1d5db);
                    cursor: pointer; transition: all 0.2s; position: relative; z-index: 2;
                    border: 2px solid var(--gh-bg); box-shadow: 0 1px 2px rgba(0,0,0,0.1);
                }
                .outline-level-dot:hover { background: var(--gh-tag-active-bg); transform: scale(1.2); }
                .outline-level-dot.active { background: var(--gh-tag-active-bg); }
                .outline-level-dot-tooltip {
                    position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%);
                    background: var(--gh-text, #374151); color: var(--gh-bg, white); padding: 4px 8px; border-radius: 4px;
                    font-size: 11px; white-space: nowrap; opacity: 0; visibility: hidden;
                    transition: all 0.2s; pointer-events: none; margin-bottom: 4px;
                }
                /* The tooltip of the first dot is aligned to the right to prevent overflow */
                .outline-level-dot:first-child .outline-level-dot-tooltip { left: 0; transform: none; }
                .outline-level-dot:hover .outline-level-dot-tooltip { opacity: 1; visibility: visible; }
                .outline-level-line {
                    position: absolute; left: 10px; right: 10px; top: 50%; height: 4px;
                    background: var(--gh-border, #e5e7eb); transform: translateY(-50%); z-index: 1; border-radius: 2px;
                }
                .outline-level-progress {
                    position: absolute; left: 0; top: 0; height: 100%; background: var(--gh-tag-active-bg);
                    border-radius: 2px; transition: width 0.2s;
                }
                /* Outline list area */
                .outline-list-wrapper { flex: 1; overflow-y: auto; padding: 8px 12px; }
                .outline-list { display: flex; flex-direction: column; gap: 2px; }
                .outline-item {
                    padding: 6px 10px 6px 10px; border-radius: 6px; cursor: pointer;
                    background: transparent; border: 1px solid transparent;
                    font-size: 13px; color: var(--gh-text, #374151); transition: all 0.15s;
                    display: flex; align-items: center; position: relative;
                }
                .outline-item:hover { background: var(--gh-hover, #f3f4f6); }
                .outline-item.highlight {
                    background: var(--gh-outline-locate-bg) !important;
                    border: 2px solid var(--gh-outline-locate-border) !important;
                    box-shadow: 0 0 10px var(--gh-outline-locate-shadow);
                    animation: outlineLocatePulse 0.6s ease-in-out 2;
                }
                @keyframes outlineLocatePulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.02); }
                }
                /* Synchronized scroll highlighting (uses right border to distinguish from left border of user question) */
                .outline-item.sync-highlight {
                    background: var(--gh-outline-sync-bg) !important;
                    border-right: 3px solid var(--gh-outline-sync-border) !important;
                    border-radius: 4px 0 0 4px;
                }
				.outline-item-toggle {
					width: 24px; min-width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center;
					color: #9ca3af; cursor: pointer; transition: all 0.2s ease;
					font-size: 16px; flex-shrink: 0; margin-right: 2px; box-sizing: border-box; border-radius: 4px;
				}
				.outline-item-toggle:hover { color: var(--gh-border-active); background-color: rgba(0,0,0,0.05); }
				.outline-item-toggle.expanded { transform: rotate(90deg); color: var(--gh-border-active); }
				.outline-item-toggle.invisible { opacity: 0; cursor: default; pointer-events: none; visibility: visible !important; display: inline-flex !important; }
				.outline-item-text { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 24px; }
                .outline-item.collapsed-children { display: none; }
                /* Outline level indentation - arrows follow the indentation, text remains aligned left */
                .outline-level-0 { padding-left: 2px; font-weight: 500; } /* User question node protrudes to the left */
                .outline-level-1 { padding-left: 10px; font-weight: 600; font-size: 14px; }
                .outline-level-2 { padding-left: 28px; font-weight: 500; }
                .outline-level-3 { padding-left: 46px; }
                .outline-level-4 { padding-left: 64px; font-size: 12px; }
                .outline-level-5 { padding-left: 82px; font-size: 12px; color: var(--gh-text-secondary, #6b7280); }
                .outline-level-6 { padding-left: 100px; font-size: 12px; color: #9ca3af; }
                /* User question node (Level 0) */
                .outline-item.user-query-node {
                    background: var(--user-query-bg, rgba(66, 133, 244, 0.08));
                    border-left: 3px solid var(--gh-border-active);
                    font-weight: 500;
                    padding-left: 8px !important;
                    /* The copy button uses absolute positioning to float above the text and does not require space to be reserved. */
                    margin-top: 8px;
                    border-radius: 4px;
                }
                .outline-item.user-query-node:first-child { margin-top: 0; }
                /* User issue badge: icon+subscript number */
                .outline-item.user-query-node .user-query-badge {
                    position: relative; display: inline-flex; align-items: center; justify-content: center;
                    width: 24px; height: 24px; margin-right: 4px; flex-shrink: 0;
                }
                .outline-item.user-query-node .user-query-badge-icon {
                    font-size: 15px; line-height: 1; color: #9ca3af; /* Gray 400 - Softer */
                }
                .outline-item.user-query-node .user-query-badge-number {
                    position: absolute; bottom: -2px; right: -4px;
                    /* Compact Pill Shape */
                    min-width: 12px; height: 12px; padding: 0 2px;
                    font-size: 8px; font-weight: 700; line-height: 12px; text-align: center;
                    color: #4b5563; background: #ffffff;
                    border: 1px solid #e5e7eb; border-radius: 99px; /* Max radius for round/pill shape */
                    /* Refined Faux Cutout */
                    box-shadow: 0 0 0 1.5px #ffffff;
                    z-index: 10;
                }
                /* Dark Mode Adaptation */
                body[data-gh-mode="dark"] .outline-item.user-query-node .user-query-badge-icon {
                    color: #6b7280; /* Gray 500 */
                }
                body[data-gh-mode="dark"] .outline-item.user-query-node .user-query-badge-number {
                    color: #e5e7eb; background: #374151; border-color: #4b5563;
                    box-shadow: 0 0 0 1.5px #1f2937;
                }
                /* User question copy button - hover above the text */
                .outline-item-copy-btn {
                    position: absolute; right: 4px; top: 50%; transform: translateY(-50%);
                    width: 24px; height: 24px;
                    display: flex; align-items: center; justify-content: center;
                    color: #6b7280; cursor: pointer; border-radius: 4px;
                    opacity: 0; transition: all 0.2s ease;
                    background: var(--gh-bg, white); /* Opaque background covers text */
                }
                .outline-item:hover .outline-item-copy-btn { opacity: 1; }
                .outline-item-copy-btn:hover { color: var(--gh-border-active); background: var(--gh-hover, #f3f4f6); }
                .outline-item-copy-btn svg { width: 14px; height: 14px; }

                body[data-gh-mode="dark"] .outline-item-copy-btn {
                    background: var(--gh-bg, #1f2937);
                    color: #9ca3af;
                }
                body[data-gh-mode="dark"] .outline-item-copy-btn:hover { background: var(--gh-hover, #374151); }

                .outline-item.user-query-node:hover { background: var(--user-query-hover-bg, rgba(66, 133, 244, 0.15)); }
                .outline-empty { text-align: center; color: #9ca3af; padding: 40px 20px; font-size: 14px; }
                /* Outline highlight effect */
                .outline-highlight { animation: outlineHighlight 2s ease-out; }
                @keyframes outlineHighlight {
                    0% { background: rgba(66, 133, 244, 0.3); }
                    100% { background: transparent; }
                }

                /* History loading mask */
                #gemini-helper-loading-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(255, 255, 255, 0.95);
                    z-index: 99999;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 16px;
                    color: #333;
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                }
                body[data-gh-mode="dark"] #gemini-helper-loading-overlay {
                    background: rgba(30, 31, 32, 0.95);
                    color: #e3e3e3;
                }
                #gemini-helper-loading-overlay .loading-spinner {
                    font-size: 48px;
                    animation: spin-anim 2s linear infinite;
                }
                @keyframes spin-anim {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                #gemini-helper-loading-overlay .loading-text {
                    font-size: 18px;
                    font-weight: 500;
                }
                #gemini-helper-loading-overlay .loading-hint {
                    font-size: 14px;
                    color: #666;
                }
                body[data-gh-mode="dark"] #gemini-helper-loading-overlay .loading-hint {
                    color: #999;
                }
                #gemini-helper-loading-overlay .loading-stop-btn {
                    margin-top: 12px;
                    padding: 8px 24px;
                    border-radius: 18px;
                    border: 1px solid rgba(128,128,128,0.3);
                    background: transparent;
                    color: inherit;
                    cursor: pointer;
                    font-size: 14px;
                    transition: background 0.2s;
                }
                #gemini-helper-loading-overlay .loading-stop-btn:hover {
                    background: rgba(128,128,128,0.1);
                }
                #gem-scroll-btn {
                    position: fixed;
                    bottom: 90px;
                    right: 20px;
                    z-index: 999999;
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: var(--gh-gradient);
                    color: #ffffff;
                    border: none;
                    font-size: 18px;
                    cursor: pointer;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.25);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    line-height: 1;
                    transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
                }
                #gem-scroll-btn:hover {
                    transform: scale(1.1);
                    box-shadow: 0 6px 16px rgba(0,0,0,0.35);
                }
                #gem-scroll-btn:active {
                    transform: scale(0.95);
                }
            `;
            document.head.appendChild(style);
        }

        /**
         * Enable topic listener (Auto Dark Mode)*/
        monitorTheme() {
            const panel = document.getElementById('gemini-helper-panel');
            if (!panel) return;

            const checkTheme = () => {
                // Refined Detection Logic: Priority Class > Data > Style
                const bodyClass = document.body.className;
                const hasDarkClass = /\bdark-theme\b/i.test(bodyClass);
                const hasLightClass = /\blight-theme\b/i.test(bodyClass);

                // 1. Explicit Class (Gemini Standard uses this)
                let isDark = false;
                if (hasDarkClass) {
                    isDark = true;
                } else if (hasLightClass) {
                    isDark = false;
                } else {
                    // 2. Data Attribute
                    const dataTheme = document.body.dataset.theme || document.documentElement.dataset.theme;
                    if (dataTheme === 'dark') {
                        isDark = true;
                    } else if (dataTheme === 'light') {
                        isDark = false;
                    } else {
                        // 3. Style color-scheme (Gemini Business uses this)
                        isDark = document.body.style.colorScheme === 'dark';
                    }
                }

                // 2. Sync to Plugin UI (ghMode) and color-scheme
                if (isDark) {
                    document.body.dataset.ghMode = 'dark';
                    // Synchronize color-scheme to ensure that native controls (such as checkbox) have consistent colors
                    document.body.style.colorScheme = 'dark';
                } else {
                    delete document.body.dataset.ghMode;
                    // Synchronize color-scheme to ensure that native controls (such as checkbox) have consistent colors
                    document.body.style.colorScheme = 'light';
                }

                // 3. Sync to Settings (Persistence) & Button Icon
                // Only update if changed to avoid redundant saves
                const currentSavedMode = this.settings.themeMode;
                const detectedMode = isDark ? 'dark' : 'light';

                // Avoid saving on every check, only if truly changed from what we think it is
                // But we need to distinguish between "detected change" and "just checking"
                // Actually, just save it if it's different.
                if (currentSavedMode !== detectedMode) {
                    this.settings.themeMode = detectedMode;
                    this.saveSettings();
                    // GM_setValue handled in saveSettings with site-scoped key
                }

                const themeBtns = [document.getElementById('theme-toggle-btn'), document.getElementById('quick-theme-btn')];
                themeBtns.forEach((themeBtn) => {
                    if (themeBtn) {
                        // Update icon using DOM methods (avoid TrustedHTML error)
                        const svgNS = 'http://www.w3.org/2000/svg';
                        const svg = document.createElementNS(svgNS, 'svg');
                        svg.setAttribute('xmlns', svgNS);
                        svg.setAttribute('height', '20px');
                        svg.setAttribute('viewBox', '0 -960 960 960');
                        svg.setAttribute('width', '20px');
                        svg.setAttribute('fill', '#FFFFFF');

                        const path = document.createElementNS(svgNS, 'path');
                        path.setAttribute(
                            'd',
                            isDark
                                ? 'M480-280q-83 0-141.5-58.5T280-480q0-83 58.5-141.5T480-680q83 0 141.5 58.5T680-480q0 83-58.5 141.5T480-280ZM200-440H40v-80h160v80Zm720 0H760v-80h160v80ZM440-760v-160h80v160h-80Zm0 720v-160h80v160h-80ZM256-650l-101-97 57-59 96 100-52 56Zm492 496-97-101 53-55 101 97-57 59Zm-98-550 97-101 59 57-100 96-56-52ZM154-212l101-97 55 53-97 101-59-57Z'
                                : 'M480-120q-150 0-255-105T120-480q0-150 105-255t255-105q14 0 27.5 1t26.5 3q-41 29-65.5 75.5T444-660q0 90 63 153t153 63q55 0 101-24.5t75-65.5q2 13 3 26.5t1 27.5q0 150-105 255T480-120Z',
                        );
                        svg.appendChild(path);

                        themeBtn.textContent = ''; // clear
                        themeBtn.appendChild(svg);
                    }
                });
            };

            checkTheme();

            if (!this.themeObserver) {
                this.themeObserver = new MutationObserver((mutations) => {
                    checkTheme();
                });
                // Listen to class changes on body (primary method), dataset attributes AND style
                this.themeObserver.observe(document.body, {
                    attributes: true,
                    attributeFilter: ['class', 'data-theme', 'style'],
                });
                this.themeObserver.observe(document.documentElement, {
                    attributes: true,
                    attributeFilter: ['data-theme'],
                });
            }
        }

        // Apply themes (Web -> DOM)
        applyTheme(targetMode) {
            const mode = targetMode || this.settings.themeMode;
            if (!mode) return;

            if (mode === 'dark') {
                document.body.classList.add('dark-theme');
                document.body.classList.remove('light-theme'); // For standard version consistency
                document.body.style.colorScheme = 'dark'; // Force color-scheme for Business
            } else {
                document.body.classList.remove('dark-theme');
                document.body.style.colorScheme = 'light'; // Force color-scheme for Business
                // Only add light-theme if we are likely on Standard version (based on url or adapter)
                // Gemini Business uses empty class for light. Standard uses 'light-theme'.
                if (window.location.host === 'gemini.google.com') {
                    document.body.classList.add('light-theme');
                }
            }
        }

        // Switch theme (User Action) - with circular diffusion animation
        toggleTheme(event) {
            const bodyClass = document.body.className;
            // Also check style for robustness
            const isDark = /\bdark-theme\b/i.test(bodyClass) || document.body.style.colorScheme === 'dark';
            const nextMode = isDark ? 'light' : 'dark';

            // Calculate animation starting point coordinates (from click position or default upper right corner)
            let x = 95,
                y = 5;
            if (event && event.clientX !== undefined) {
                x = (event.clientX / window.innerWidth) * 100;
                y = (event.clientY / window.innerHeight) * 100;
            } else {
                // Try to get from theme button location
                const themeBtn = document.getElementById('theme-toggle-btn') || document.getElementById('quick-theme-btn');
                if (themeBtn) {
                    const rect = themeBtn.getBoundingClientRect();
                    x = ((rect.left + rect.width / 2) / window.innerWidth) * 100;
                    y = ((rect.top + rect.height / 2) / window.innerHeight) * 100;
                }
            }

            // Set CSS variables
            document.documentElement.style.setProperty('--theme-x', `${x}%`);
            document.documentElement.style.setProperty('--theme-y', `${y}%`);

            // Execute the core logic of theme switching
            const doToggle = () => {
                // Prefer using the adapter's native switching logic (for Gemini Business)
                if (typeof this.siteAdapter.toggleTheme === 'function') {
                    return this.siteAdapter.toggleTheme(nextMode).then((success) => {
                        if (!success) {
                            showToast(this.t('autoThemeFailed'));
                        }
                    });
                }
                this.applyTheme(nextMode);
            };

            // Use the View Transitions API (if your browser supports it)
            if (document.startViewTransition) {
                const transition = document.startViewTransition(() => {
                    doToggle();
                });

                // Apply custom animation
                transition.ready.then(() => {
                    const animation = isDark ? 'themeReveal' : 'themeShrink';
                    document.documentElement.animate(
                        {
                            clipPath: isDark
                                ? ['circle(0% at var(--theme-x) var(--theme-y))', 'circle(150% at var(--theme-x) var(--theme-y))']
                                : ['circle(150% at var(--theme-x) var(--theme-y))', 'circle(0% at var(--theme-x) var(--theme-y))'],
                        },
                        {
                            duration: 800,
                            easing: 'ease-in-out',
                            pseudoElement: isDark ? '::view-transition-new(root)' : '::view-transition-old(root)',
                        },
                    );
                });
            } else {
                // Downgrade: switch directly
                doToggle();
            }
        }

        createUI() {
            const existingPanel = document.getElementById('gemini-helper-panel');
            const existingBar = document.querySelector('.selected-prompt-bar');
            const existingBtnGroup = document.getElementById('quick-btn-group');

            if (existingPanel) existingPanel.remove();
            if (existingBar) existingBar.remove();
            if (existingBtnGroup) existingBtnGroup.remove();

            const panel = createElement('div', {
                id: 'gemini-helper-panel',
                className: this.isCollapsed ? 'collapsed' : '',
            });

            // Header
            const header = createElement('div', { className: 'prompt-panel-header' });
            const title = createElement('div', { className: 'prompt-panel-title' });
            title.appendChild(createElement('span', {}, '✨'));
            title.appendChild(createElement('span', {}, this.t('panelTitle')));

            const controls = createElement('div', { className: 'prompt-panel-controls' });

            // Theme Switch Button (SVG Icon) - Moved to Controls
            const themeBtn = createElement('button', {
                id: 'theme-toggle-btn',
                className: 'prompt-panel-btn',
                title: this.t('toggleTheme'),
                style: '', // use class style
            });
            // Initial icon state (Default to Light mode -> Show Moon for toggle to dark)
            const svgNS = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(svgNS, 'svg');
            svg.setAttribute('xmlns', svgNS);
            svg.setAttribute('height', '20px');
            svg.setAttribute('viewBox', '0 -960 960 960');
            svg.setAttribute('width', '20px');
            svg.setAttribute('fill', '#FFFFFF');
            const path = document.createElementNS(svgNS, 'path');
            // Default Moon Icon (for Light Mode)
            path.setAttribute(
                'd',
                'M480-120q-150 0-255-105T120-480q0-150 105-255t255-105q14 0 27.5 1t26.5 3q-41 29-65.5 75.5T444-660q0 90 63 153t153 63q55 0 101-24.5t75-65.5q2 13 3 26.5t1 27.5q0 150-105 255T480-120Z',
            );
            svg.appendChild(path);
            themeBtn.appendChild(svg);

            themeBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent bubbling and trigger Header double-click (privacy mode)
                this.toggleTheme();
            });
            themeBtn.addEventListener('dblclick', (e) => e.stopPropagation()); // Prevent double-click bubbling
            controls.appendChild(themeBtn);

            const refreshBtn = createElement(
                'button',
                {
                    className: 'prompt-panel-btn',
                    id: 'refresh-prompts',
                    title: this.t('refreshPrompts'),
                },
                '⟳',
            );
            refreshBtn.addEventListener('click', () => {
                refreshBtn.classList.add('loading');
                // Smart refresh based on current Tab
                if (this.currentTab === 'outline') {
                    this.refreshOutline();
                    showToast(this.t('refreshed'));
                } else if (this.currentTab === 'prompts') {
                    this.refreshPromptList();
                    showToast(this.t('refreshed'));
                } else if (this.currentTab === 'conversations') {
                    // Only refresh the UI display and do not perform sidebar synchronization
                    this.conversationManager?.createUI();
                    showToast(this.t('refreshed'));
                } else {
                    showToast(this.t('refreshed'));
                }
                setTimeout(() => refreshBtn.classList.remove('loading'), 500);
            });
            const toggleBtn = createElement(
                'button',
                {
                    className: 'prompt-panel-btn',
                    id: 'toggle-panel',
                    title: this.t('collapse'),
                },

                this.isCollapsed ? '+' : '−', // Set the icon according to the initial state
            );
            // Note: The event monitoring of toggleBtn is bound uniformly in bindEvents to avoid repeated binding.
            // New tab button
            // New tab button (only shown if setting is turned on and site supports it)
            if (this.settings.tabSettings?.openInNewTab && this.siteAdapter.supportsNewTab()) {
                const newTabBtn = createElement(
                    'button',
                    {
                        className: 'prompt-panel-btn',
                        id: 'new-tab-btn',
                        title: this.t('newTabTooltip'),
                        style: 'margin-right: 2px;',
                    },
                    '+',
                );
                newTabBtn.addEventListener('click', () => {
                    const url = this.siteAdapter.getNewTabUrl();
                    if (url) {
                        window.open(url, '_blank');
                    }
                });
                controls.appendChild(newTabBtn);
            }

            // Setting button (fixed in the header, does not occupy the Tab position)
            const settingsBtn = createElement(
                'button',
                {
                    className: 'prompt-panel-btn',
                    id: 'settings-btn',
                    title: this.t('tabSettings'),
                },
                '⚙',
            );
            settingsBtn.addEventListener('click', () => {
                if (this.currentTab === 'settings') {
                    // Already on the settings page, return to the previous Tab (default prompt word)
                    this.switchTab(this.previousTab || 'prompts');
                } else {
                    // Remember the current Tab and enter settings
                    this.previousTab = this.currentTab;
                    this.switchTab('settings');
                }
            });

            controls.appendChild(settingsBtn);
            controls.appendChild(refreshBtn);
            controls.appendChild(toggleBtn);

            header.appendChild(title);
            header.appendChild(controls);

            // Double-click the panel title to switch to privacy mode (Boss Key)
            title.style.cursor = 'pointer';
            title.addEventListener('dblclick', () => {
                if (this.tabRenameManager) {
                    const isPrivate = this.tabRenameManager.togglePrivacyMode();
                    this.saveSettings();
                    // Synchronize the privacy mode switch status in the settings panel
                    const privacyToggle = document.getElementById('toggle-privacy-mode');
                    if (privacyToggle) {
                        privacyToggle.classList.toggle('active', isPrivate);
                    }
                    // Synchronize the disabled state of the disguised title input box
                    const privacyTitleItem = privacyToggle?.closest('.setting-item')?.nextElementSibling;
                    if (privacyTitleItem && privacyTitleItem.classList.contains('setting-item')) {
                        const privacyTitleInput = privacyTitleItem.querySelector('input');
                        if (privacyTitleInput) {
                            privacyTitleInput.disabled = !isPrivate;
                            privacyTitleItem.style.opacity = isPrivate ? '1' : '0.5';
                            privacyTitleItem.style.pointerEvents = isPrivate ? 'auto' : 'none';
                        }
                    }
                    showToast(isPrivate ? '🔒 Private mode enabled' : '🔓 Private mode disabled');
                }
            });

            // Tab bar
            const tabs = createElement('div', { className: 'prompt-panel-tabs' });

            // Render Tabs in the order they are set
            const tabOrder = this.settings.tabOrder || DEFAULT_TAB_ORDER;

            // Ensure that all Tabs exist (to prevent new tabs from being added to the new version or configuration being lost)
            const allTabs = new Set([...tabOrder, ...DEFAULT_TAB_ORDER]);
            // Filter out undefined Tab IDs
            const validTabs = Array.from(allTabs).filter((id) => TAB_DEFINITIONS[id]);

            validTabs.forEach((tabId) => {
                const def = TAB_DEFINITIONS[tabId];

                // Special handling: if the outline is disabled, add hidden class but still render (to maintain DOM structure consistency, or to handle visibility later in switchTab)
                // Adjust the logic slightly here: create a button, and the initial class is determined based on the state
                let className = 'prompt-panel-tab';
                if (this.currentTab === tabId) className += ' active';

                // Outline special explicit and implicit logic
                if (tabId === 'outline' && !this.settings.outline?.enabled) {
                    className += ' hidden';
                }
                // Special explicit and implicit logic of prompt words
                if (tabId === 'prompts' && !this.settings.prompts?.enabled) {
                    className += ' hidden';
                }
                // Session special explicit and implicit logic
                if (tabId === 'conversations' && this.settings.conversations?.enabled === false) {
                    className += ' hidden';
                }

                // Set Tab not to render here (moved to header button)
                if (tabId === 'settings') return;

                const btn = createElement('button', {
                    className: className,
                    'data-tab': tabId,
                    id: `${tabId}-tab`,
                });

                // icon + text
                btn.appendChild(createElement('span', { style: 'margin-right: 4px;' }, def.icon));
                btn.appendChild(document.createTextNode(this.t(def.labelKey)));
                // btn.appendChild(document.createTextNode(this.t(def.labelKey)));

                btn.addEventListener('click', () => this.switchTab(tabId));
                tabs.appendChild(btn);
            });

            panel.appendChild(header);

            // ============================================================
            // ⚠️ MIGRATION NOTICE (Version 999.0.0)
            // ============================================================
            if (!GM_getValue('gemini_migration_notice_dismissed', false)) {
                const notice = createElement('div', { className: 'gh-migration-notice' });
                const isZh = this.lang.startsWith('zh');

                const contentDiv = createElement('div', { className: 'gh-notice-content' });

                contentDiv.appendChild(document.createTextNode('⚠️ '));
                const boldText = createElement('b', {}, 'Gemini Helper is discontinued');
                contentDiv.appendChild(boldText);
                contentDiv.appendChild(document.createTextNode('. Please migrate to '));

                // Ophel Link
                const ophelLink = createElement('a', {
                    href: 'https://github.com/urzeye/ophel',
                    target: '_blank',
                    className: 'gh-notice-link',
                });
                const boldOphel = createElement('b', {}, 'Ophel');
                ophelLink.appendChild(boldOphel);
                contentDiv.appendChild(ophelLink);

                contentDiv.appendChild(document.createTextNode(' for the best experience.'));

                const actionLink = createElement(
                    'a',
                    {
                        href: 'https://github.com/urzeye/ophel',
                        target: '_blank',
                        className: 'gh-notice-link',
                    },
                    'Check it out →',
                );
                contentDiv.appendChild(actionLink);

                // Close Button
                const closeBtn = createElement(
                    'button',
                    {
                        className: 'gh-notice-close',
                        title: 'Dismiss',
                    },
                    '×',
                );

                closeBtn.addEventListener('click', () => {
                    GM_setValue('gemini_migration_notice_dismissed', true);
                    notice.remove();
                });

                notice.appendChild(contentDiv);
                notice.appendChild(closeBtn);
                panel.appendChild(notice);
            }
            // ============================================================
            panel.appendChild(tabs);

            // Content containers need to be created in a fixed order (the DOM structure is not affected by the Tab order, only the Tab button order)
            // 1. Prompt word panel content area
            const promptsContent = createElement('div', {
                className: `prompt-panel-content${this.currentTab === 'prompts' ? '' : ' hidden'}`,
                id: 'prompts-content',
            });

            const searchBar = createElement('div', { className: 'prompt-search-bar' });
            const searchInput = createElement('input', {
                className: 'prompt-search-input',
                id: 'prompt-search',
                type: 'text',
                placeholder: this.t('searchPlaceholder'),
            });
            searchBar.appendChild(searchInput);

            const categories = createElement('div', { className: 'prompt-categories', id: 'prompt-categories' });
            const list = createElement('div', { className: 'prompt-list', id: 'prompt-list' });

            const addBtn = createElement('button', { className: 'add-prompt-btn', id: 'add-prompt' });
            addBtn.appendChild(createElement('span', {}, '+'));
            addBtn.appendChild(createElement('span', {}, this.t('addPrompt')));

            promptsContent.appendChild(searchBar);
            promptsContent.appendChild(categories);
            promptsContent.appendChild(list);
            promptsContent.appendChild(addBtn);

            // 2. Outline panel content area
            const outlineContent = createElement('div', {
                className: `prompt-panel-content${this.currentTab === 'outline' ? '' : ' hidden'}`,
                id: 'outline-content',
            });
            // Initialize the outline manager
            this.outlineManager = new OutlineManager({
                container: outlineContent,
                settings: this.settings,
                siteAdapter: this.siteAdapter, // Pass in siteAdapter for positioning function
                onSettingsChange: () => this.saveSettings(),
                onJumpBefore: () => this.anchorManager.setAnchor(this.scrollManager.scrollTop),
                i18n: (k) => this.t(k),
            });
            // If the outline is the currently active tab, immediately enable the Observer
            if (this.currentTab === 'outline') {
                this.outlineManager.setActive(true);
            }

            // 3. Session panel content area
            const conversationsContent = createElement('div', {
                className: `prompt-panel-content${this.currentTab === 'conversations' ? '' : ' hidden'}`,
                id: 'conversations-content',
            });
            // Initialize session manager
            this.conversationManager = new ConversationManager({
                container: conversationsContent,
                settings: this.settings,
                siteAdapter: this.siteAdapter,
                i18n: (k) => this.t(k),
            });
            // If the session is the currently active tab, enable it immediately
            if (this.currentTab === 'conversations') {
                this.conversationManager.setActive(true);
            }

            // 4. Set the panel content area
            const settingsContent = createElement('div', {
                className: `prompt-panel-content${this.currentTab === 'settings' ? '' : ' hidden'}`,
                id: 'settings-content',
            });
            this.createSettingsContent(settingsContent);

            panel.appendChild(promptsContent);
            panel.appendChild(outlineContent);
            panel.appendChild(conversationsContent);
            panel.appendChild(settingsContent);

            document.body.appendChild(panel);

            // Select the prompt word floating bar
            const selectedBar = createElement('div', { className: 'selected-prompt-bar', style: 'user-select: none;' });
            selectedBar.appendChild(createElement('span', { style: 'user-select: none;' }, this.t('currentPrompt')));
            selectedBar.appendChild(
                createElement('span', {
                    className: 'selected-prompt-text',
                    id: 'selected-prompt-text',
                    style: 'user-select: none;',
                }),
            );
            const clearBtn = createElement('button', { className: 'clear-prompt-btn', id: 'clear-prompt' }, '×');
            selectedBar.appendChild(clearBtn);
            document.body.appendChild(selectedBar);

            // Unify side button group
            const quickBtnGroup = createElement('div', {
                className: 'quick-btn-group' + (this.isCollapsed ? ' collapsed' : ''),
                id: 'quick-btn-group',
            });

            // button factory function
            const createQuickButton = (id, def, enabled, extraClass = '') => {
                // Add the btn-disabled class to the disabled button (set display: none !important in CSS)
                const disabledClass = enabled ? '' : ' btn-disabled';
                const btn = createElement(
                    'button',
                    {
                        className: 'quick-prompt-btn' + (extraClass ? ' ' + extraClass : '') + disabledClass,
                        id: id === 'anchor' ? 'quick-anchor-btn' : id === 'theme' ? 'quick-theme-btn' : undefined,
                        title: this.t(def.labelKey),
                    },
                    def.icon,
                );

                // The initial state of the anchor button is grayed out
                if (id === 'anchor') {
                    btn.style.opacity = '0.4';
                    btn.style.cursor = 'default';
                    btn.title = 'No anchor point';
                }

                return btn;
            };

            // Create a manual anchor button group
            const createManualAnchorGroup = (enabled) => {
                const fragment = document.createDocumentFragment();
                const disabledClass = enabled ? '' : ' btn-disabled';

                const setAnchorBtn = createElement(
                    'button',
                    {
                        className: 'quick-prompt-btn manual-anchor-btn set-btn' + disabledClass,
                        id: 'manual-anchor-set-btn',
                        title: this.t('setAnchor'),
                    },
                    '📍',
                );
                setAnchorBtn.addEventListener('click', () => this.setAnchorManually());
                fragment.appendChild(setAnchorBtn);

                const backAnchorBtn = createElement(
                    'button',
                    {
                        className: 'quick-prompt-btn manual-anchor-btn back-btn' + disabledClass,
                        id: 'manual-anchor-back-btn',
                        title: this.t('noAnchor'),
                    },
                    '↩',
                );
                backAnchorBtn.addEventListener('click', () => {
                    if (this.savedAnchorTop !== null) {
                        this.backToManualAnchor();
                    }
                });
                fragment.appendChild(backAnchorBtn);

                const clearAnchorBtn = createElement(
                    'button',
                    {
                        className: 'quick-prompt-btn manual-anchor-btn clear-btn' + disabledClass,
                        id: 'manual-anchor-clear-btn',
                        title: this.t('clearAnchor'),
                    },
                    '✕',
                );
                clearAnchorBtn.addEventListener('click', () => {
                    if (this.savedAnchorTop !== null) {
                        this.clearAnchorManually();
                    }
                });
                fragment.appendChild(clearAnchorBtn);

                return fragment;
            };

            // event handler
            const buttonActions = {
                scrollTop: () => this.scrollToTop(),
                scrollBottom: () => this.scrollToBottom(),
                panel: () => this.togglePanel(),
                anchor: () => this.handleAnchorClick(),
                theme: (e) => {
                    e.stopPropagation();
                    this.toggleTheme();
                },
            };

            // Save button reference
            const quickButtons = {};

            // Dynamically create buttons based on configuration
            const btnOrder = this.settings.collapsedButtonsOrder || DEFAULT_COLLAPSED_BUTTONS_ORDER;

            // Smart divider logic
            // Keep track of the last actually rendered button (disabled buttons don't count)
            let prevRenderedType = null; // 'panelOnly' | 'always' | null
            let prevRenderedId = null;
            let isFirstRendered = true;

            btnOrder.forEach((btnConfig, index) => {
                const def = COLLAPSED_BUTTON_DEFS[btnConfig.id];
                if (!def) return;

                const isEnabled = def.canToggle ? btnConfig.enabled : true;
                const currentType = def.isPanelOnly ? 'panelOnly' : 'always';

                // If button is disabled, skip (does not render, does not update state)
                if (!isEnabled) {
                    return;
                }

                // === Smart divider insertion ===
                // Rule 1: Insert panel-only divider when type switches from always to panelOnly
                // Rule 2: When the type is switched from panelOnly to always, insert a constant display line
                // Rule 3: Special treatment for manualAnchor - a separator line is required above (unless it is the first button to be rendered)
                if (!isFirstRendered && prevRenderedType !== null) {
                    // A divider line is required above manualAnchor (it is always displayed because manualAnchor itself is a constantly displayed button)
                    if (btnConfig.id === 'manualAnchor') {
                        quickBtnGroup.appendChild(createElement('div', { className: 'divider' }));
                    }
                    // The previous one is manualAnchor, which requires a separator line
                    else if (prevRenderedId === 'manualAnchor') {
                        // The divider type depends on the current button
                        const dividerClass = currentType === 'panelOnly' ? 'divider panel-only' : 'divider';
                        quickBtnGroup.appendChild(createElement('div', { className: dividerClass }));
                    }
                    // Insert separator line when switching types
                    else if (prevRenderedType !== currentType) {
                        // Divider type: If the next is a panelOnly area, the divider is also panel-only
                        const dividerClass = currentType === 'panelOnly' ? 'divider panel-only' : 'divider';
                        quickBtnGroup.appendChild(createElement('div', { className: dividerClass }));
                    }
                }

                // === Create Button ===
                if (btnConfig.id === 'manualAnchor') {
                    // Manual anchors are a set of buttons
                    quickBtnGroup.appendChild(createManualAnchorGroup(isEnabled));
                } else {
                    // Normal button
                    const extraClass = def.isPanelOnly ? 'panel-only' : '';
                    const btn = createQuickButton(btnConfig.id, def, isEnabled, extraClass);
                    quickButtons[btnConfig.id] = btn;
                    quickBtnGroup.appendChild(btn);
                }

                // Update state (only for actual rendered buttons)
                prevRenderedType = currentType;
                prevRenderedId = btnConfig.id;
                isFirstRendered = false;
            });

            // Binding events
            Object.keys(quickButtons).forEach((id) => {
                const btn = quickButtons[id];
                const action = buttonActions[id];
                if (action) {
                    btn.addEventListener('click', action);
                }
            });

            document.body.appendChild(quickBtnGroup);

            // Quick jump button group - placed at the bottom of the panel
            const scrollNavContainer = createElement('div', {
                className: 'scroll-nav-container',
                id: 'scroll-nav-container',
            });
            const navScrollTopBtn = createElement('button', {
                className: 'scroll-nav-btn',
                id: 'scroll-top-btn',
                title: this.t('scrollTop'),
            });
            navScrollTopBtn.appendChild(createElement('span', {}, '⬆'));
            navScrollTopBtn.appendChild(createElement('span', {}, this.t('scrollTop')));

            const navAnchorBtn = createElement('button', {
                className: 'scroll-nav-btn icon-only',
                id: 'scroll-anchor-btn',
                title: 'No anchor point',
                style: 'opacity: 0.4; cursor: default;',
            });
            navAnchorBtn.appendChild(createElement('span', {}, '⚓'));

            const navScrollBottomBtn = createElement('button', {
                className: 'scroll-nav-btn',
                id: 'scroll-bottom-btn',
                title: this.t('scrollBottom'),
            });
            navScrollBottomBtn.appendChild(createElement('span', {}, '⬇'));
            navScrollBottomBtn.appendChild(createElement('span', {}, this.t('scrollBottom')));

            navScrollTopBtn.addEventListener('click', () => this.scrollToTop());
            navAnchorBtn.addEventListener('click', () => this.handleAnchorClick());
            navScrollBottomBtn.addEventListener('click', () => this.scrollToBottom());

            scrollNavContainer.appendChild(navScrollTopBtn);
            scrollNavContainer.appendChild(navAnchorBtn);
            scrollNavContainer.appendChild(navScrollBottomBtn);
            panel.appendChild(scrollNavContainer);

            this.refreshCategories();
            this.refreshPromptList();

            // Initialize anchor button state
            setTimeout(() => {
                this.updateAnchorButtonState(this.anchorManager.hasAnchor());
                this.updateManualAnchorButtonState(this.savedAnchorTop !== null);
            }, 0);
        }

        // Tab switch
        switchTab(tabName) {
            this.currentTab = tabName;

            // Update Tab activation status
            document.querySelectorAll('.prompt-panel-tab').forEach((tab) => {
                tab.classList.toggle('active', tab.dataset.tab === tabName);
            });

            // Update settings button activation status
            const settingsBtn = document.getElementById('settings-btn');
            if (settingsBtn) {
                settingsBtn.classList.toggle('active', tabName === 'settings');
            }

            // Switch content area
            document.getElementById('prompts-content')?.classList.toggle('hidden', tabName !== 'prompts');
            document.getElementById('outline-content')?.classList.toggle('hidden', tabName !== 'outline');
            document.getElementById('conversations-content')?.classList.toggle('hidden', tabName !== 'conversations');
            document.getElementById('settings-content')?.classList.toggle('hidden', tabName !== 'settings');

            // Notify OutlineManager of activation status (used to control automatic update visibility)
            if (this.outlineManager) {
                this.outlineManager.setActive(tabName === 'outline');
            }

            // Notify ConversationManager of activation status
            if (this.conversationManager) {
                this.conversationManager.setActive(tabName === 'conversations');
            }

            // Update tooltip for refresh button
            const refreshBtn = document.getElementById('refresh-prompts');
            if (refreshBtn) {
                const titleMap = {
                    prompts: this.t('refreshPrompts'),
                    outline: this.t('refreshOutline'),
                    conversations: this.t('conversationsRefresh'),
                    settings: this.t('refreshSettings'),
                };
                refreshBtn.title = titleMap[tabName] || this.t('refresh');
            }

            // Automatically refresh when switching to outline
            if (tabName === 'outline') {
                this.refreshOutline();
            }
        }

        // Refresh outline
        refreshOutline() {
            if (!this.settings.outline?.enabled) return;
            const showUserQueries = this.settings.outline?.showUserQueries || false;
            const outline = this.siteAdapter.extractOutline(6, showUserQueries);
            if (this.outlineManager) {
                this.outlineManager.update(outline);
            }
        }

        // Create a collapsible area helper method
        createCollapsibleSection(title, content, options = {}) {
            const { defaultExpanded = false } = options;
            const section = createElement('div', { className: 'settings-section' });

            // Title bar (can be clicked to collapse/expand)
            const header = createElement('div', {
                className: 'settings-section-title',
                style: 'cursor: pointer; display: flex; justify-content: space-between; align-items: center; user-select: none;',
            });

            const headerLeft = createElement('div', { style: 'display: flex; align-items: center; gap: 6px;' });
            // arrow
            const arrow = createElement(
                'span',
                {
                    style: 'font-size: 10px; color: #9ca3af; transition: transform 0.2s; display: inline-block;',
                    className: 'collapse-arrow',
                },
                '▶',
            );

            const headerTitle = createElement('span', {}, title);
            headerLeft.appendChild(arrow);
            headerLeft.appendChild(headerTitle);

            header.appendChild(headerLeft);
            // If there are elements on the right (such as switch status prompts, etc.), you can extend options and pass it in, leaving it blank for now.

            section.appendChild(header);

            // content container
            const contentContainer = createElement('div', {
                className: 'settings-accordion-content',
                style: `display: ${defaultExpanded ? 'block' : 'none'}; padding-top: 8px; animation: slideDown 0.2s;`,
            });
            contentContainer.appendChild(content);

            // Toggle folded state
            let isExpanded = defaultExpanded;
            const updateState = () => {
                contentContainer.style.display = isExpanded ? 'block' : 'none';
                arrow.style.transform = isExpanded ? 'rotate(90deg)' : 'rotate(0deg)';
            };
            // initialization state
            if (defaultExpanded) arrow.style.transform = 'rotate(90deg)';

            header.addEventListener('click', () => {
                isExpanded = !isExpanded;
                updateState();
            });

            section.appendChild(contentContainer);
            return section;
        }

        // Create settings panel content
        createSettingsContent(container) {
            const content = createElement('div', { className: 'settings-content' });

            // 1. Language settings (keep on top)
            const langSection = createElement('div', { className: 'settings-section' });
            langSection.appendChild(createElement('div', { className: 'settings-section-title' }, this.t('settingsTitle')));

            const langItem = createElement('div', { className: 'setting-item' });
            const langInfo = createElement('div', { className: 'setting-item-info' });
            langInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('languageLabel')));
            langInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('languageDesc')));

            const langSelect = createElement('select', { className: 'setting-select', id: 'select-language' });
            const currentLang = GM_getValue(SETTING_KEYS.LANGUAGE, 'en');
            [
                { value: 'auto', label: this.t('languageAuto') },
                { value: 'zh-CN', label: this.t('languageZhCN') },
                { value: 'zh-TW', label: this.t('languageZhTW') },
                { value: 'en', label: this.t('languageEn') },
            ].forEach((opt) => {
                const option = createElement('option', { value: opt.value }, opt.label);
                if (opt.value === currentLang) option.selected = true;
                langSelect.appendChild(option);
            });
            langSelect.addEventListener('change', () => {
                GM_setValue(SETTING_KEYS.LANGUAGE, langSelect.value);
                resetLanguageCache(); // Clear the language cache for global t()
                this.lang = detectLanguage();
                this.i18n = I18N[this.lang];
                this.createStyles();
                this.createUI();
                this.bindEvents();
                this.switchTab('settings');
                showToast(langSelect.value === 'auto' ? this.t('languageAuto') : langSelect.options[langSelect.selectedIndex].text);
            });

            langItem.appendChild(langInfo);
            langItem.appendChild(langSelect);
            langSection.appendChild(langItem);

            content.appendChild(langSection);

            // 2. Model lock setting (foldable)
            let lockSection = null;
            if (this.registry && this.registry.adapters) {
                const adaptersWithLock = this.registry.adapters;
                if (adaptersWithLock.length > 0) {
                    const lockContainer = createElement('div', {});
                    // Generate configuration lines for each site
                    adaptersWithLock.forEach((adapter) => {
                        const siteId = adapter.getSiteId();
                        const siteConfig = this.settings.modelLockConfig[siteId] || adapter.getDefaultLockSettings();

                        const row = createElement('div', {
                            className: 'site-lock-row',
                            style: 'display: flex; align-items: center; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--gh-hover, #f3f4f6);',
                        });

                        const leftCol = createElement('div', { style: 'display: flex; align-items: center; flex: 1; gap: 12px;' });
                        const nameLabel = createElement('div', { style: 'font-size: 14px; font-weight: 500; color: var(--gh-text, #374151); min-width: 80px;' }, adapter.getName());
                        const toggle = createElement('div', {
                            className: 'setting-toggle' + (siteConfig.enabled ? ' active' : ''),
                            style: 'transform: scale(0.8);',
                        });

                        leftCol.appendChild(nameLabel);
                        leftCol.appendChild(toggle);

                        const rightCol = createElement('div', {});
                        const keywordInput = createElement('input', {
                            type: 'text',
                            className: 'prompt-input-title',
                            value: siteConfig.keyword || '',
                            placeholder: this.t('modelKeywordPlaceholder'),
                            style: 'width: 80px; padding: 4px 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 12px; text-align: center;',
                        });

                        const updateState = () => {
                            keywordInput.disabled = !siteConfig.enabled;
                            keywordInput.style.opacity = siteConfig.enabled ? '1' : '0.5';
                            keywordInput.style.cursor = siteConfig.enabled ? 'text' : 'not-allowed';
                            toggle.className = 'setting-toggle' + (siteConfig.enabled ? ' active' : '');
                        };
                        updateState();

                        toggle.addEventListener('click', (e) => {
                            e.stopPropagation();
                            siteConfig.enabled = !siteConfig.enabled;
                            this.settings.modelLockConfig[siteId] = siteConfig;
                            updateState();
                            this.saveSettings();
                            if (siteId === this.siteAdapter.getSiteId() && siteConfig.enabled) {
                                this.siteAdapter.lockModel(siteConfig.keyword);
                            }
                        });

                        keywordInput.addEventListener('change', () => {
                            siteConfig.keyword = keywordInput.value.trim();
                            this.settings.modelLockConfig[siteId] = siteConfig;
                            this.saveSettings();
                        });

                        rightCol.appendChild(keywordInput);
                        row.appendChild(leftCol);
                        row.appendChild(rightCol);
                        lockContainer.appendChild(row);
                    });

                    lockSection = this.createCollapsibleSection(this.t('modelLockTitle'), lockContainer);
                }
            }

            // 3. Page width setting (foldable)
            const widthContainer = createElement('div', {});

            // enable switch
            const enableWidthItem = createElement('div', { className: 'setting-item' });
            const enableWidthInfo = createElement('div', { className: 'setting-item-info' });
            enableWidthInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('enablePageWidth')));
            enableWidthInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('pageWidthDesc')));
            const enableToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.pageWidth && this.settings.pageWidth.enabled ? ' active' : ''),
                id: 'toggle-page-width',
            });
            enableToggle.addEventListener('click', () => {
                this.settings.pageWidth.enabled = !this.settings.pageWidth.enabled;
                enableToggle.classList.toggle('active', this.settings.pageWidth.enabled);
                this.saveSettings();
                if (this.widthStyleManager) {
                    this.widthStyleManager.updateConfig(this.settings.pageWidth);
                }
                showToast(this.settings.pageWidth.enabled ? this.t('settingOn') : this.t('settingOff'));
            });
            enableWidthItem.appendChild(enableWidthInfo);
            enableWidthItem.appendChild(enableToggle);
            widthContainer.appendChild(enableWidthItem);

            // value setting
            const widthValueItem = createElement('div', { className: 'setting-item' });
            const widthValueInfo = createElement('div', { className: 'setting-item-info' });
            widthValueInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('widthValue')));

            const widthControls = createElement('div', { className: 'setting-controls' });
            const widthInput = createElement('input', {
                type: 'number',
                className: 'setting-select',
                id: 'width-value-input',
                value: this.settings.pageWidth ? this.settings.pageWidth.value : '70',
                style: 'width: 65px !important; min-width: 65px !important; text-align: right;',
            });
            const unitSelect = createElement('select', {
                className: 'setting-select',
                id: 'width-unit-select',
                style: 'width: 65px;',
            });
            ['%', 'px'].forEach((unit) => {
                const option = createElement('option', { value: unit }, unit);
                if (this.settings.pageWidth && this.settings.pageWidth.unit === unit) option.selected = true;
                unitSelect.appendChild(option);
            });

            const validateAndSave = () => {
                let val = parseFloat(widthInput.value);
                const unit = unitSelect.value;
                if (unit === '%') {
                    if (val > 100) val = 100;
                    if (val < 10) val = 10;
                } else {
                    if (val < 400) val = 400;
                }
                if (val !== parseFloat(widthInput.value)) widthInput.value = val;
                this.settings.pageWidth.value = val.toString();
                this.settings.pageWidth.unit = unit;
                this.saveSettings();
                if (this.widthStyleManager) this.widthStyleManager.updateConfig(this.settings.pageWidth);
            };

            let timeout;
            widthInput.addEventListener('input', () => {
                if (widthInput.value.length > 5) widthInput.value = widthInput.value.slice(0, 5);
                if (unitSelect.value === '%' && parseFloat(widthInput.value) > 100) widthInput.value = '100';
                else if (unitSelect.value === 'px' && parseFloat(widthInput.value) <= 100) widthInput.value = '1200';
                clearTimeout(timeout);
                timeout = setTimeout(validateAndSave, 500);
            });
            widthInput.addEventListener('change', validateAndSave);
            unitSelect.addEventListener('change', () => {
                if (unitSelect.value === '%' && parseFloat(widthInput.value) > 100) widthInput.value = '70';
                else if (unitSelect.value === 'px' && parseFloat(widthInput.value) <= 100) widthInput.value = '1200';
                validateAndSave();
                showToast(`${this.t('widthValue')}: ${widthInput.value}${unitSelect.value}`);
            });

            widthControls.appendChild(widthInput);
            widthControls.appendChild(unitSelect);
            widthValueItem.appendChild(widthValueInfo);
            widthValueItem.appendChild(widthControls);
            widthContainer.appendChild(widthValueItem);

            // Prevent autoscrolling (moved in from other settings)
            const scrollLockItem = createElement('div', { className: 'setting-item' });
            const scrollLockInfo = createElement('div', { className: 'setting-item-info' });
            scrollLockInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('preventAutoScrollLabel')));
            scrollLockInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('preventAutoScrollDesc')));

            const scrollLockToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.preventAutoScroll ? ' active' : ''),
                id: 'toggle-scroll-lock',
            });
            scrollLockToggle.addEventListener('click', () => {
                this.settings.preventAutoScroll = !this.settings.preventAutoScroll;
                scrollLockToggle.classList.toggle('active', this.settings.preventAutoScroll);
                this.saveSettings();
                if (this.scrollLockManager) {
                    this.scrollLockManager.setEnabled(this.settings.preventAutoScroll);
                }
                showToast(this.settings.preventAutoScroll ? this.t('settingOn') : this.t('settingOff'));
            });
            scrollLockItem.appendChild(scrollLockInfo);
            scrollLockItem.appendChild(scrollLockToggle);
            widthContainer.appendChild(scrollLockItem);

            const widthSection = this.createCollapsibleSection(this.t('pageDisplaySettings'), widthContainer);

            // 4. Interface layout (foldable)
            const layoutContainer = createElement('div', {});
            const tabDesc = createElement(
                'div',
                {
                    className: 'setting-item-desc',
                    style: 'padding: 0 12px 8px 12px; margin-bottom: 4px;',
                },
                this.t('tabOrderDesc'),
            );
            layoutContainer.appendChild(tabDesc);

            const currentOrder = this.settings.tabOrder || DEFAULT_TAB_ORDER;
            // Filter out settings (moved to header button, not involved in sorting)
            const validOrder = currentOrder.filter((id) => TAB_DEFINITIONS[id] && id !== 'settings');

            validOrder.forEach((tabId, index) => {
                const def = TAB_DEFINITIONS[tabId];
                const item = createElement('div', { className: 'setting-item' });
                const info = createElement('div', { className: 'setting-item-info' });
                info.appendChild(createElement('div', { className: 'setting-item-label' }, this.t(def.labelKey)));

                const controls = createElement('div', { className: 'setting-controls' });

                // Special treatment: If it is an outline Tab, add a switch next to the sort button
                if (tabId === 'outline') {
                    const outlineToggle = createElement('div', {
                        className: 'setting-toggle' + (this.settings.outline?.enabled ? ' active' : ''),
                        id: 'toggle-outline-inline',
                        style: 'transform: scale(0.8); margin-right: 12px;',
                        title: this.t('enableOutline'), // add hint
                    });
                    outlineToggle.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.settings.outline.enabled = !this.settings.outline.enabled;
                        outlineToggle.title = this.settings.outline.enabled ? this.t('disableOutline') : this.t('enableOutline');
                        outlineToggle.classList.toggle('active', this.settings.outline.enabled);
                        this.saveSettings();

                        const outlineTab = document.getElementById('outline-tab');
                        if (outlineTab) outlineTab.classList.toggle('hidden', !this.settings.outline.enabled);

                        if (!this.settings.outline.enabled && this.currentTab === 'outline') this.switchTab('settings');

                        // Update auto-update status
                        if (this.outlineManager) {
                            this.outlineManager.updateAutoUpdateState();
                        }

                        showToast(this.settings.outline.enabled ? this.t('settingOn') : this.t('settingOff'));
                    });
                    controls.appendChild(outlineToggle);
                }

                // Special processing: If it is the prompt word Tab, add a switch next to the sort button
                if (tabId === 'prompts') {
                    const promptsToggle = createElement('div', {
                        className: 'setting-toggle' + (this.settings.prompts?.enabled ? ' active' : ''),
                        id: 'toggle-prompts-inline',
                        style: 'transform: scale(0.8); margin-right: 12px;',
                        title: this.t('togglePrompts'),
                    });
                    promptsToggle.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.settings.prompts.enabled = !this.settings.prompts.enabled;
                        promptsToggle.classList.toggle('active', this.settings.prompts.enabled);
                        this.saveSettings();

                        const promptsTab = document.getElementById('prompts-tab');
                        if (promptsTab) promptsTab.classList.toggle('hidden', !this.settings.prompts.enabled);

                        if (!this.settings.prompts.enabled && this.currentTab === 'prompts') this.switchTab('settings');

                        showToast(this.settings.prompts.enabled ? this.t('settingOn') : this.t('settingOff'));
                    });
                    controls.appendChild(promptsToggle);
                }

                // Special treatment: If it is a session Tab, add a switch next to the sort button
                if (tabId === 'conversations') {
                    // Make sure the conversations settings object exists
                    if (!this.settings.conversations) {
                        this.settings.conversations = { enabled: true };
                    }
                    const conversationsToggle = createElement('div', {
                        className: 'setting-toggle' + (this.settings.conversations?.enabled !== false ? ' active' : ''),
                        id: 'toggle-conversations-inline',
                        style: 'transform: scale(0.8); margin-right: 12px;',
                        title: this.t('toggleConversations'),
                    });
                    conversationsToggle.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.settings.conversations.enabled = !this.settings.conversations.enabled;
                        conversationsToggle.classList.toggle('active', this.settings.conversations.enabled);
                        this.saveSettings();

                        const conversationsTab = document.getElementById('conversations-tab');
                        if (conversationsTab) conversationsTab.classList.toggle('hidden', !this.settings.conversations.enabled);

                        if (!this.settings.conversations.enabled && this.currentTab === 'conversations') this.switchTab('settings');

                        showToast(this.settings.conversations.enabled ? this.t('settingOn') : this.t('settingOff'));
                    });
                    controls.appendChild(conversationsToggle);
                }

                const upBtn = createElement('button', {
                    className: 'prompt-panel-btn',
                    style: 'background: var(--gh-hover, #f3f4f6); color: #4b5563; width: 32px; height: 32px; font-size: 16px; margin-right: 4px; border: 1px solid var(--gh-border, #e5e7eb);',
                    title: this.t('moveUp'),
                });
                upBtn.textContent = '⬆';
                upBtn.disabled = index === 0;

                const downBtn = createElement('button', {
                    className: 'prompt-panel-btn',
                    style: 'background: var(--gh-hover, #f3f4f6); color: #4b5563; width: 32px; height: 32px; font-size: 16px; border: 1px solid var(--gh-border, #e5e7eb);',
                    title: this.t('moveDown'),
                });
                downBtn.textContent = '⬇';
                downBtn.disabled = index === validOrder.length - 1;

                [upBtn, downBtn].forEach((btn) => {
                    if (btn.disabled) {
                        btn.style.opacity = '0.4';
                        btn.style.cursor = 'not-allowed';
                        btn.style.background = 'var(--gh-hover, #f3f4f6)';
                    } else {
                        btn.style.opacity = '1';
                        btn.style.cursor = 'pointer';
                        btn.onmouseover = () => {
                            btn.style.background = 'var(--gh-border, #e5e7eb)';
                            btn.style.color = '#111827';
                        };
                        btn.onmouseout = () => {
                            btn.style.background = 'var(--gh-hover, #f3f4f6)';
                            btn.style.color = '#4b5563';
                        };
                    }
                });

                upBtn.addEventListener('click', () => {
                    if (index > 0) {
                        const newOrder = [...validOrder];
                        [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
                        this.settings.tabOrder = newOrder;
                        this.saveSettings();
                        this.createUI();
                        this.bindEvents();
                        this.switchTab('settings');
                    }
                });

                downBtn.addEventListener('click', () => {
                    if (index < validOrder.length - 1) {
                        const newOrder = [...validOrder];
                        [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
                        this.settings.tabOrder = newOrder;
                        this.saveSettings();
                        this.createUI();
                        this.bindEvents();
                        this.switchTab('settings');
                    }
                });

                controls.appendChild(upBtn);
                controls.appendChild(downBtn);

                item.appendChild(info);
                item.appendChild(controls);
                layoutContainer.appendChild(item);
            });

            const layoutSection = this.createCollapsibleSection(this.t('tabOrderSettings'), layoutContainer);

            // 4.2 Session settings
            const convSettingsContainer = createElement('div', {});

            // Update cancel pin switch during synchronization
            const syncUnpinItem = createElement('div', { className: 'setting-item' });
            const syncUnpinInfo = createElement('div', { className: 'setting-item-info' });
            syncUnpinInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('conversationsSyncUnpinLabel')));
            syncUnpinInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('conversationsSyncUnpinDesc')));

            const syncUnpinToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.conversations?.syncUnpin ? ' active' : ''),
                id: 'toggle-sync-unpin',
            });
            syncUnpinToggle.addEventListener('click', () => {
                if (!this.settings.conversations) this.settings.conversations = {};
                this.settings.conversations.syncUnpin = !this.settings.conversations.syncUnpin;
                syncUnpinToggle.classList.toggle('active', this.settings.conversations.syncUnpin);
                this.saveSettings();
                showToast(this.settings.conversations.syncUnpin ? this.t('settingOn') : this.t('settingOff'));
            });
            syncUnpinItem.appendChild(syncUnpinInfo);
            syncUnpinItem.appendChild(syncUnpinToggle);
            convSettingsContainer.appendChild(syncUnpinItem);

            // Folder rainbow color switch
            const folderRainbowItem = createElement('div', { className: 'setting-item' });
            const folderRainbowInfo = createElement('div', { className: 'setting-item-info' });
            folderRainbowInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('folderRainbowLabel')));
            folderRainbowInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('folderRainbowDesc')));

            const folderRainbowToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.conversations?.folderRainbow !== false ? ' active' : ''),
                id: 'toggle-folder-rainbow',
            });
            folderRainbowToggle.addEventListener('click', () => {
                if (!this.settings.conversations) this.settings.conversations = {};
                this.settings.conversations.folderRainbow = !this.settings.conversations.folderRainbow;
                // Handle the case of undefined -> false (default is true)
                if (this.settings.conversations.folderRainbow === undefined) {
                    this.settings.conversations.folderRainbow = false;
                }
                folderRainbowToggle.classList.toggle('active', this.settings.conversations.folderRainbow !== false);
                this.saveSettings();
                // Refresh session UI
                if (this.conversationManager) this.conversationManager.createUI();
                showToast(this.settings.conversations.folderRainbow !== false ? this.t('settingOn') : this.t('settingOff'));
            });
            folderRainbowItem.appendChild(folderRainbowInfo);
            folderRainbowItem.appendChild(folderRainbowToggle);
            convSettingsContainer.appendChild(folderRainbowItem);

            const convSettingsSection = this.createCollapsibleSection(this.t('conversationsSettingsTitle'), convSettingsContainer, { defaultExpanded: false });

            // 4.5 Reading history settings
            const anchorContainer = createElement('div', {});

            // persistence switch
            const anchorPersistenceItem = createElement('div', { className: 'setting-item' });
            const anchorPersistenceInfo = createElement('div', { className: 'setting-item-info' });
            anchorPersistenceInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('readingHistoryPersistence')));
            anchorPersistenceInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('readingHistoryPersistenceDesc')));

            const anchorPersistenceToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.readingHistory.persistence ? ' active' : ''),
                id: 'toggle-anchor-persistence',
            });

            // Automatic recovery switch
            const anchorAutoRestoreItem = createElement('div', { className: 'setting-item' });
            const anchorAutoRestoreInfo = createElement('div', { className: 'setting-item-info' });
            anchorAutoRestoreInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('autoRestore')));
            anchorAutoRestoreInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('autoRestoreDesc')));
            const anchorAutoRestoreToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.readingHistory.autoRestore ? ' active' : ''),
                id: 'toggle-anchor-auto-restore',
            });

            // Cleanup time settings
            const anchorCleanupItem = createElement('div', { className: 'setting-item' });
            const anchorCleanupInfo = createElement('div', { className: 'setting-item-info' });
            anchorCleanupInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('readingHistoryCleanup')));
            anchorCleanupInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('readingHistoryCleanupDesc')));

            const anchorCleanupControls = createElement('div', { className: 'setting-controls' });
            const anchorCleanupInput = createElement('select', { className: 'setting-select' });

            // Populate cleaning options
            const cleanupOptions = [
                { val: 1, label: `1 ${this.t('daysSuffix')}` },
                { val: 3, label: `3 ${this.t('daysSuffix')}` },
                { val: 7, label: `7 ${this.t('daysSuffix')}` },
                { val: 30, label: `30 ${this.t('daysSuffix')}` },
                { val: 90, label: `90 ${this.t('daysSuffix')}` },
                { val: -1, label: this.t('cleanupInfinite') },
            ];
            cleanupOptions.forEach((opt) => {
                const option = createElement('option', { value: opt.val }, opt.label);
                if (this.settings.readingHistory.cleanupDays == opt.val) option.selected = true;
                anchorCleanupInput.appendChild(option);
            });

            // Linkage logic function
            const updateDependency = (enabled) => {
                if (enabled) {
                    anchorAutoRestoreItem.style.opacity = '1';
                    anchorAutoRestoreItem.style.pointerEvents = 'auto';
                    anchorCleanupItem.style.opacity = '1';
                    anchorCleanupItem.style.pointerEvents = 'auto';
                } else {
                    anchorAutoRestoreItem.style.opacity = '0.5';
                    anchorAutoRestoreItem.style.pointerEvents = 'none';
                    anchorCleanupItem.style.opacity = '0.5';
                    anchorCleanupItem.style.pointerEvents = 'none';
                }
            };

            // Initialize linkage
            updateDependency(this.settings.readingHistory.persistence);

            anchorPersistenceToggle.addEventListener('click', () => {
                this.settings.readingHistory.persistence = !this.settings.readingHistory.persistence;
                anchorPersistenceToggle.classList.toggle('active', this.settings.readingHistory.persistence);
                this.saveSettings();
                updateDependency(this.settings.readingHistory.persistence);
                showToast(this.settings.readingHistory.persistence ? this.t('settingOn') : this.t('settingOff'));
            });

            anchorAutoRestoreToggle.addEventListener('click', () => {
                this.settings.readingHistory.autoRestore = !this.settings.readingHistory.autoRestore;
                anchorAutoRestoreToggle.classList.toggle('active', this.settings.readingHistory.autoRestore);
                this.saveSettings();
                showToast(this.settings.readingHistory.autoRestore ? this.t('settingOn') : this.t('settingOff'));
            });

            anchorCleanupInput.addEventListener('change', () => {
                this.settings.readingHistory.cleanupDays = parseInt(anchorCleanupInput.value);
                this.saveSettings();
                showToast(`${this.t('readingHistoryCleanup')}: ${anchorCleanupInput.options[anchorCleanupInput.selectedIndex].text}`);
            });

            anchorPersistenceItem.appendChild(anchorPersistenceInfo);
            anchorPersistenceItem.appendChild(anchorPersistenceToggle);

            anchorAutoRestoreItem.appendChild(anchorAutoRestoreInfo);
            anchorAutoRestoreItem.appendChild(anchorAutoRestoreToggle);

            anchorCleanupControls.appendChild(anchorCleanupInput);
            anchorCleanupItem.appendChild(anchorCleanupInfo);
            anchorCleanupItem.appendChild(anchorCleanupControls);

            anchorContainer.appendChild(anchorPersistenceItem);
            anchorContainer.appendChild(anchorAutoRestoreItem);
            anchorContainer.appendChild(anchorCleanupItem);

            // showCollapsedAnchor has been moved to Panel Settings
            anchorContainer.appendChild(anchorPersistenceItem);
            anchorContainer.appendChild(anchorAutoRestoreItem);
            anchorContainer.appendChild(anchorCleanupItem);

            const anchorSection = this.createCollapsibleSection(this.t('readingNavigationSettings'), anchorContainer);

            // 5. Outline detailed settings
            const outlineSettingsContainer = createElement('div', {});

            // Automatic update switch
            const autoUpdateItem = createElement('div', { className: 'setting-item' });
            const autoUpdateInfo = createElement('div', { className: 'setting-item-info' });
            autoUpdateInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('outlineAutoUpdateLabel')));
            autoUpdateInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('outlineAutoUpdateDesc')));

            const autoUpdateToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.outline.autoUpdate ? ' active' : ''),
                id: 'toggle-outline-auto-update',
            });
            autoUpdateToggle.addEventListener('click', () => {
                this.settings.outline.autoUpdate = !this.settings.outline.autoUpdate;
                autoUpdateToggle.classList.toggle('active', this.settings.outline.autoUpdate);
                this.saveSettings();
                if (this.outlineManager) this.outlineManager.updateAutoUpdateState();
                showToast(this.settings.outline.autoUpdate ? this.t('settingOn') : this.t('settingOff'));
            });
            autoUpdateItem.appendChild(autoUpdateInfo);
            autoUpdateItem.appendChild(autoUpdateToggle);
            outlineSettingsContainer.appendChild(autoUpdateItem);

            // update interval
            const updateIntervalItem = createElement('div', { className: 'setting-item' });
            const updateIntervalInfo = createElement('div', { className: 'setting-item-info' });
            updateIntervalInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('outlineUpdateIntervalLabel')));
            const updateIntervalControls = createElement('div', { className: 'setting-controls' });
            const updateIntervalInput = createElement('input', {
                type: 'number',
                className: 'setting-select',
                value: this.settings.outline.updateInterval,
                style: 'width: 60px !important; text-align: center;',
                min: 1,
            });
            updateIntervalInput.addEventListener('change', () => {
                let val = parseInt(updateIntervalInput.value, 10);
                if (val < 1) val = 1; // Minimum 1 second
                updateIntervalInput.value = val;
                this.settings.outline.updateInterval = val;
                this.saveSettings();
                // OutlineManager will automatically use the new interval when triggering the next update
                showToast(this.t('outlineIntervalUpdated').replace('{val}', val));
            });
            updateIntervalControls.appendChild(updateIntervalInput);
            updateIntervalItem.appendChild(updateIntervalInfo);
            updateIntervalItem.appendChild(updateIntervalControls);
            outlineSettingsContainer.appendChild(updateIntervalItem);

            // Synchronous scroll switch
            const syncScrollItem = createElement('div', { className: 'setting-item' });
            const syncScrollInfo = createElement('div', { className: 'setting-item-info' });
            syncScrollInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('outlineSyncScrollLabel')));
            syncScrollInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('outlineSyncScrollDesc')));

            const syncScrollToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.outline.syncScroll ? ' active' : ''),
                id: 'toggle-outline-sync-scroll',
            });
            syncScrollToggle.addEventListener('click', () => {
                this.settings.outline.syncScroll = !this.settings.outline.syncScroll;
                syncScrollToggle.classList.toggle('active', this.settings.outline.syncScroll);
                this.saveSettings();
                if (this.outlineManager) this.outlineManager.updateSyncScrollState();
                showToast(this.settings.outline.syncScroll ? this.t('settingOn') : this.t('settingOff'));
            });
            syncScrollItem.appendChild(syncScrollInfo);
            syncScrollItem.appendChild(syncScrollToggle);
            outlineSettingsContainer.appendChild(syncScrollItem);

            const outlineSettingsSection = this.createCollapsibleSection(this.t('outlineSettings'), outlineSettingsContainer, { defaultExpanded: false });

            // 5.5 Panel settings
            const panelSettingsContainer = createElement('div', {});

            // 5.5.1 Default display panel switch
            const defaultPanelStateItem = createElement('div', { className: 'setting-item' });
            const defaultPanelStateInfo = createElement('div', { className: 'setting-item-info' });
            defaultPanelStateInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('defaultPanelStateLabel')));
            defaultPanelStateInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('defaultPanelStateDesc')));

            const defaultPanelStateToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.defaultPanelState ? ' active' : ''),
                id: 'toggle-default-panel-state',
            });
            defaultPanelStateToggle.addEventListener('click', () => {
                this.settings.defaultPanelState = !this.settings.defaultPanelState;
                defaultPanelStateToggle.classList.toggle('active', this.settings.defaultPanelState);
                this.saveSettings();
                showToast(this.settings.defaultPanelState ? this.t('settingOn') : this.t('settingOff'));
            });
            defaultPanelStateItem.appendChild(defaultPanelStateInfo);
            defaultPanelStateItem.appendChild(defaultPanelStateToggle);
            panelSettingsContainer.appendChild(defaultPanelStateItem);

            // 5.5.2 Automatically hide panel switch
            const autoHidePanelItem = createElement('div', { className: 'setting-item' });
            const autoHidePanelInfo = createElement('div', { className: 'setting-item-info' });
            autoHidePanelInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('autoHidePanelLabel')));
            autoHidePanelInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('autoHidePanelDesc')));

            const autoHidePanelToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.autoHidePanel ? ' active' : ''),
                id: 'toggle-auto-hide-panel',
            });
            autoHidePanelToggle.addEventListener('click', () => {
                this.settings.autoHidePanel = !this.settings.autoHidePanel;
                autoHidePanelToggle.classList.toggle('active', this.settings.autoHidePanel);
                this.saveSettings();
                showToast(this.settings.autoHidePanel ? this.t('settingOn') : this.t('settingOff'));
            });
            autoHidePanelItem.appendChild(autoHidePanelInfo);
            autoHidePanelItem.appendChild(autoHidePanelToggle);
            panelSettingsContainer.appendChild(autoHidePanelItem);

            // 5.5.3 Edge adsorption hidden switch
            const edgeSnapHideItem = createElement('div', { className: 'setting-item' });
            const edgeSnapHideInfo = createElement('div', { className: 'setting-item-info' });
            edgeSnapHideInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('edgeSnapHideLabel')));
            edgeSnapHideInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('edgeSnapHideDesc')));

            const edgeSnapHideToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.edgeSnapHide ? ' active' : ''),
                id: 'toggle-edge-snap-hide',
            });
            edgeSnapHideToggle.addEventListener('click', () => {
                this.settings.edgeSnapHide = !this.settings.edgeSnapHide;
                edgeSnapHideToggle.classList.toggle('active', this.settings.edgeSnapHide);
                this.saveSettings();
                // Restores panel if feature is turned off and currently in snap state
                if (!this.settings.edgeSnapHide && this.edgeSnapState) {
                    this.unsnap();
                }
                showToast(this.settings.edgeSnapHide ? this.t('settingOn') : this.t('settingOff'));
            });
            edgeSnapHideItem.appendChild(edgeSnapHideInfo);
            edgeSnapHideItem.appendChild(edgeSnapHideToggle);
            panelSettingsContainer.appendChild(edgeSnapHideItem);

            // 5.5.4 Collapse panel button sorting
            const collapsedBtnDesc = createElement(
                'div',
                {
                    className: 'setting-item-desc',
                    style: 'padding: 0 12px 8px 12px; margin-bottom: 4px;',
                },
                this.t('collapsedButtonsOrderDesc') || 'Adjust the display order of collapsed panel buttons',
            );
            panelSettingsContainer.appendChild(collapsedBtnDesc);

            const currentBtnOrder = this.settings.collapsedButtonsOrder || DEFAULT_COLLAPSED_BUTTONS_ORDER;

            currentBtnOrder.forEach((btnConfig, index) => {
                const def = COLLAPSED_BUTTON_DEFS[btnConfig.id];
                if (!def) return;

                const item = createElement('div', { className: 'setting-item' });
                const info = createElement('div', { className: 'setting-item-info' });
                const label = createElement('div', {
                    className: 'setting-item-label',
                    style: 'display: flex; align-items: center;',
                });
                const iconSpan = createElement('span', { style: 'display: inline-block; width: 24px; text-align: center; margin-right: 4px;' }, def.icon);
                const textSpan = createElement('span', {}, this.t(def.labelKey));
                label.appendChild(iconSpan);
                label.appendChild(textSpan);
                info.appendChild(label);

                const controls = createElement('div', { className: 'setting-controls' });

                // Switchable button (anchor/theme) adds switch
                if (def.canToggle) {
                    const toggle = createElement('div', {
                        className: 'setting-toggle' + (btnConfig.enabled ? ' active' : ''),
                        style: 'transform: scale(0.8); margin-right: 12px;',
                    });
                    toggle.addEventListener('click', (e) => {
                        e.stopPropagation();
                        btnConfig.enabled = !btnConfig.enabled;
                        toggle.classList.toggle('active', btnConfig.enabled);
                        this.saveSettings();
                        this.createUI();
                        this.bindEvents();
                        this.switchTab('settings');
                        showToast(btnConfig.enabled ? this.t('settingOn') : this.t('settingOff'));
                    });
                    controls.appendChild(toggle);
                }

                // Move button up and down
                const upBtn = createElement('button', {
                    className: 'prompt-panel-btn',
                    style: 'background: var(--gh-hover, #f3f4f6); color: #4b5563; width: 32px; height: 32px; font-size: 16px; margin-right: 4px; border: 1px solid var(--gh-border, #e5e7eb);',
                    title: this.t('moveUp'),
                });
                upBtn.textContent = '⬆';
                upBtn.disabled = index === 0;

                const downBtn = createElement('button', {
                    className: 'prompt-panel-btn',
                    style: 'background: var(--gh-hover, #f3f4f6); color: #4b5563; width: 32px; height: 32px; font-size: 16px; border: 1px solid var(--gh-border, #e5e7eb);',
                    title: this.t('moveDown'),
                });
                downBtn.textContent = '⬇';
                downBtn.disabled = index === currentBtnOrder.length - 1;

                [upBtn, downBtn].forEach((btn) => {
                    if (btn.disabled) {
                        btn.style.opacity = '0.4';
                        btn.style.cursor = 'not-allowed';
                    } else {
                        btn.style.opacity = '1';
                        btn.style.cursor = 'pointer';
                        btn.onmouseover = () => {
                            btn.style.background = 'var(--gh-border, #e5e7eb)';
                            btn.style.color = '#111827';
                        };
                        btn.onmouseout = () => {
                            btn.style.background = 'var(--gh-hover, #f3f4f6)';
                            btn.style.color = '#4b5563';
                        };
                    }
                });

                upBtn.addEventListener('click', () => {
                    if (index > 0) {
                        const newOrder = [...currentBtnOrder];
                        [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
                        this.settings.collapsedButtonsOrder = newOrder;
                        this.saveSettings();
                        this.createUI();
                        this.bindEvents();
                        this.switchTab('settings');
                    }
                });

                downBtn.addEventListener('click', () => {
                    if (index < currentBtnOrder.length - 1) {
                        const newOrder = [...currentBtnOrder];
                        [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
                        this.settings.collapsedButtonsOrder = newOrder;
                        this.saveSettings();
                        this.createUI();
                        this.bindEvents();
                        this.switchTab('settings');
                    }
                });

                controls.appendChild(upBtn);
                controls.appendChild(downBtn);

                item.appendChild(info);
                item.appendChild(controls);
                panelSettingsContainer.appendChild(item);
            });

            const panelSettingsSection = this.createCollapsibleSection(this.t('panelSettingsTitle'), panelSettingsContainer, { defaultExpanded: false });

            // 6. Tab settings
            const tabSettingsContainer = createElement('div', {});

            // 6.1 New tab page opening switch
            if (this.siteAdapter.supportsNewTab()) {
                const newTabItem = createElement('div', { className: 'setting-item' });
                const newTabInfo = createElement('div', { className: 'setting-item-info' });
                newTabInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('openNewTabLabel')));
                newTabInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('openNewTabDesc')));

                const newTabToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.tabSettings?.openInNewTab ? ' active' : ''),
                    id: 'toggle-new-tab',
                });
                newTabToggle.addEventListener('click', () => {
                    this.settings.tabSettings.openInNewTab = !this.settings.tabSettings.openInNewTab;
                    newTabToggle.classList.toggle('active', this.settings.tabSettings.openInNewTab);
                    this.saveSettings();
                    this.createUI();
                    this.bindEvents();
                    if (this.currentTab === 'settings') {
                        this.switchTab('settings');
                    }
                    showToast(this.settings.tabSettings.openInNewTab ? this.t('settingOn') : this.t('settingOff'));
                });

                newTabItem.appendChild(newTabInfo);
                newTabItem.appendChild(newTabToggle);
                tabSettingsContainer.appendChild(newTabItem);
            }

            // 6.2 Automatically rename tabs switch (only displayed on supported sites)
            if (this.siteAdapter.supportsTabRename()) {
                const renameTabItem = createElement('div', { className: 'setting-item' });
                const renameTabInfo = createElement('div', { className: 'setting-item-info' });
                renameTabInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('autoRenameTabLabel')));
                renameTabInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('autoRenameTabDesc')));

                const renameTabToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.tabSettings?.autoRenameTab ? ' active' : ''),
                    id: 'toggle-auto-rename-tab',
                });
                renameTabItem.appendChild(renameTabInfo);
                renameTabItem.appendChild(renameTabToggle);
                tabSettingsContainer.appendChild(renameTabItem);

                // 6.3 Detection frequency
                const intervalItem = createElement('div', { className: 'setting-item' });
                const intervalInfo = createElement('div', { className: 'setting-item-info' });
                intervalInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('renameIntervalLabel')));
                intervalInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('renameIntervalDesc')));

                const intervalControls = createElement('div', { className: 'setting-controls' });
                const intervalSelect = createElement('select', {
                    className: 'setting-select',
                    id: 'select-rename-interval',
                });
                const intervalOptions = [1, 3, 5, 10, 30, 60];
                intervalOptions.forEach((val) => {
                    const option = createElement('option', { value: val }, `${val} ${this.t('secondsSuffix')}`);
                    if (this.settings.tabSettings?.renameInterval === val) option.selected = true;
                    intervalSelect.appendChild(option);
                });
                intervalSelect.addEventListener('change', () => {
                    this.settings.tabSettings.renameInterval = parseInt(intervalSelect.value);
                    this.saveSettings();
                    if (this.tabRenameManager && this.tabRenameManager.isActive()) {
                        this.tabRenameManager.setInterval(this.settings.tabSettings.renameInterval);
                    }
                    showToast(`${this.t('renameIntervalLabel')}: ${intervalSelect.value}${this.t('secondsSuffix')}`);
                });

                intervalControls.appendChild(intervalSelect);
                intervalItem.appendChild(intervalInfo);
                intervalItem.appendChild(intervalControls);
                tabSettingsContainer.appendChild(intervalItem);

                // Define status update function
                const updateIntervalState = () => {
                    const isEnabled = this.settings.tabSettings.autoRenameTab;
                    intervalSelect.disabled = !isEnabled;
                    intervalItem.style.opacity = isEnabled ? '1' : '0.5';
                    intervalItem.style.pointerEvents = isEnabled ? 'auto' : 'none';
                };

                // initialization state
                updateIntervalState();

                // Bind switch click event
                renameTabToggle.addEventListener('click', () => {
                    this.settings.tabSettings.autoRenameTab = !this.settings.tabSettings.autoRenameTab;
                    renameTabToggle.classList.toggle('active', this.settings.tabSettings.autoRenameTab);
                    this.saveSettings();

                    // Update detection frequency item status
                    updateIntervalState();

                    // Start/Stop TabRenameManager
                    if (this.tabRenameManager) {
                        if (this.settings.tabSettings.autoRenameTab) {
                            this.tabRenameManager.start();
                        } else {
                            this.tabRenameManager.stop();
                        }
                    }

                    showToast(this.settings.tabSettings.autoRenameTab ? this.t('settingOn') : this.t('settingOff'));
                });
            }

            // 6.4 Show build status (showStatus)
            if (this.siteAdapter.supportsTabRename()) {
                const showStatusItem = createElement('div', { className: 'setting-item' });
                const showStatusInfo = createElement('div', { className: 'setting-item-info' });
                showStatusInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('showStatusLabel')));
                showStatusInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('showStatusDesc')));

                const showStatusToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.tabSettings?.showStatus !== false ? ' active' : ''),
                    id: 'toggle-show-status',
                });
                showStatusToggle.addEventListener('click', () => {
                    this.settings.tabSettings.showStatus = !this.settings.tabSettings.showStatus;
                    showStatusToggle.classList.toggle('active', this.settings.tabSettings.showStatus);
                    this.saveSettings();
                    if (this.tabRenameManager) this.tabRenameManager.updateTabName(true);
                    showToast(this.settings.tabSettings.showStatus ? this.t('settingOn') : this.t('settingOff'));
                });

                showStatusItem.appendChild(showStatusInfo);
                showStatusItem.appendChild(showStatusToggle);
                tabSettingsContainer.appendChild(showStatusItem);
            }

            // 6.5 Title Format (titleFormat)
            if (this.siteAdapter.supportsTabRename()) {
                const formatItem = createElement('div', { className: 'setting-item' });
                const formatInfo = createElement('div', { className: 'setting-item-info' });
                formatInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('titleFormatLabel')));
                formatInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('titleFormatDesc')));

                const formatInput = createElement('input', {
                    type: 'text',
                    className: 'prompt-input-title',
                    value: this.settings.tabSettings?.titleFormat || '{status}{title}',
                    style: 'width: 130px; padding: 4px 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 12px;',
                });
                formatInput.addEventListener('change', () => {
                    this.settings.tabSettings.titleFormat = formatInput.value.trim() || '{status}{title}';
                    this.saveSettings();
                    if (this.tabRenameManager) this.tabRenameManager.updateTabName(true);
                });

                formatItem.appendChild(formatInfo);
                formatItem.appendChild(formatInput);
                tabSettingsContainer.appendChild(formatItem);
            }

            // 6.6 Send desktop notification (showNotification)
            if (this.siteAdapter.supportsTabRename()) {
                const notificationItem = createElement('div', { className: 'setting-item' });
                const notificationInfo = createElement('div', { className: 'setting-item-info' });
                notificationInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('showNotificationLabel')));
                notificationInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('showNotificationDesc')));

                const notificationToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.tabSettings?.showNotification ? ' active' : ''),
                    id: 'toggle-show-notification',
                });
                notificationToggle.addEventListener('click', () => {
                    this.settings.tabSettings.showNotification = !this.settings.tabSettings.showNotification;
                    notificationToggle.classList.toggle('active', this.settings.tabSettings.showNotification);
                    this.saveSettings();
                    showToast(this.settings.tabSettings.showNotification ? this.t('settingOn') : this.t('settingOff'));
                });

                notificationItem.appendChild(notificationInfo);
                notificationItem.appendChild(notificationToggle);
                tabSettingsContainer.appendChild(notificationItem);

                // 6.6.1 Notification Sound (notificationSound)
                const soundItem = createElement('div', { className: 'setting-item' });
                const soundInfo = createElement('div', { className: 'setting-item-info' });
                soundInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('notificationSoundLabel')));
                soundInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('notificationSoundDesc')));

                const soundToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.tabSettings?.notificationSound ? ' active' : ''),
                    id: 'toggle-notification-sound',
                });

                soundItem.appendChild(soundInfo);
                soundItem.appendChild(soundToggle);
                tabSettingsContainer.appendChild(soundItem);

                // 6.6.2 Volume slider (notificationVolume)
                const volumeItem = createElement('div', { className: 'setting-item' });
                const volumeInfo = createElement('div', { className: 'setting-item-info' });
                volumeInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('notificationVolumeLabel')));

                const volumeControls = createElement('div', {
                    className: 'setting-controls',
                    style: 'display: flex; align-items: center; gap: 8px;',
                });
                const volumeSlider = createElement('input', {
                    type: 'range',
                    min: '0.1',
                    max: '1.0',
                    step: '0.1',
                    value: this.settings.tabSettings?.notificationVolume ?? 0.5,
                    style: 'width: 80px; cursor: pointer;',
                    id: 'slider-notification-volume',
                });
                const volumeDisplay = createElement(
                    'span',
                    {
                        style: 'min-width: 36px; text-align: right; font-size: 12px; color: var(--gh-text-secondary, #666);',
                    },
                    `${Math.round((this.settings.tabSettings?.notificationVolume ?? 0.5) * 100)}%`,
                );

                volumeSlider.addEventListener('input', () => {
                    const val = parseFloat(volumeSlider.value);
                    volumeDisplay.textContent = `${Math.round(val * 100)}%`;
                    this.settings.tabSettings.notificationVolume = val;
                    this.saveSettings();
                });

                volumeControls.appendChild(volumeSlider);
                volumeControls.appendChild(volumeDisplay);
                volumeItem.appendChild(volumeInfo);
                volumeItem.appendChild(volumeControls);
                tabSettingsContainer.appendChild(volumeItem);

                // Linkage logic: The volume slider is grayed out according to the status of the notification sound switch.
                const updateVolumeState = () => {
                    const isEnabled = this.settings.tabSettings.notificationSound;
                    volumeSlider.disabled = !isEnabled;
                    volumeItem.style.opacity = isEnabled ? '1' : '0.5';
                    volumeItem.style.pointerEvents = isEnabled ? 'auto' : 'none';
                };
                updateVolumeState();

                // Bind notification sound switch click event
                soundToggle.addEventListener('click', () => {
                    this.settings.tabSettings.notificationSound = !this.settings.tabSettings.notificationSound;
                    soundToggle.classList.toggle('active', this.settings.tabSettings.notificationSound);
                    this.saveSettings();
                    updateVolumeState();
                    showToast(this.settings.tabSettings.notificationSound ? this.t('settingOn') : this.t('settingOff'));
                });

                // 6.6.3 Notify when in the foreground (notifyWhenFocused)
                const focusNotifyItem = createElement('div', { className: 'setting-item' });
                const focusNotifyInfo = createElement('div', { className: 'setting-item-info' });
                focusNotifyInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('notifyWhenFocusedLabel')));
                focusNotifyInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('notifyWhenFocusedDesc')));

                const focusNotifyToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.tabSettings?.notifyWhenFocused ? ' active' : ''),
                    id: 'toggle-notify-when-focused',
                });
                focusNotifyToggle.addEventListener('click', () => {
                    this.settings.tabSettings.notifyWhenFocused = !this.settings.tabSettings.notifyWhenFocused;
                    focusNotifyToggle.classList.toggle('active', this.settings.tabSettings.notifyWhenFocused);
                    this.saveSettings();
                    showToast(this.settings.tabSettings.notifyWhenFocused ? this.t('settingOn') : this.t('settingOff'));
                });

                focusNotifyItem.appendChild(focusNotifyInfo);
                focusNotifyItem.appendChild(focusNotifyToggle);
                tabSettingsContainer.appendChild(focusNotifyItem);
            }

            // 6.7 Automatic window on top (autoFocus)
            if (this.siteAdapter.supportsTabRename()) {
                const autoFocusItem = createElement('div', { className: 'setting-item' });
                const autoFocusInfo = createElement('div', { className: 'setting-item-info' });
                autoFocusInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('autoFocusLabel')));
                autoFocusInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('autoFocusDesc')));

                const autoFocusToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.tabSettings?.autoFocus ? ' active' : ''),
                    id: 'toggle-auto-focus',
                });
                autoFocusToggle.addEventListener('click', () => {
                    this.settings.tabSettings.autoFocus = !this.settings.tabSettings.autoFocus;
                    autoFocusToggle.classList.toggle('active', this.settings.tabSettings.autoFocus);
                    this.saveSettings();
                    showToast(this.settings.tabSettings.autoFocus ? this.t('settingOn') : this.t('settingOff'));
                });

                autoFocusItem.appendChild(autoFocusInfo);
                autoFocusItem.appendChild(autoFocusToggle);
                tabSettingsContainer.appendChild(autoFocusItem);
            }

            // 6.8 Privacy Mode (privacyMode)
            if (this.siteAdapter.supportsTabRename()) {
                const privacyItem = createElement('div', { className: 'setting-item' });
                const privacyInfo = createElement('div', { className: 'setting-item-info' });
                privacyInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('privacyModeLabel')));
                privacyInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('privacyModeDesc')));

                const privacyToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.tabSettings?.privacyMode ? ' active' : ''),
                    id: 'toggle-privacy-mode',
                });

                privacyItem.appendChild(privacyInfo);
                privacyItem.appendChild(privacyToggle);
                tabSettingsContainer.appendChild(privacyItem);

                // 6.9 Disguise title input box (privacyTitle)
                const privacyTitleItem = createElement('div', { className: 'setting-item' });
                const privacyTitleInfo = createElement('div', { className: 'setting-item-info' });
                privacyTitleInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('privacyTitleLabel')));

                const privacyTitleInput = createElement('input', {
                    type: 'text',
                    className: 'prompt-input-title',
                    value: this.settings.tabSettings?.privacyTitle || 'Google',
                    placeholder: this.t('privacyTitlePlaceholder'),
                    style: 'width: 100px; padding: 4px 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 12px;',
                });
                privacyTitleInput.addEventListener('change', () => {
                    this.settings.tabSettings.privacyTitle = privacyTitleInput.value.trim() || 'Google';
                    this.saveSettings();
                    if (this.settings.tabSettings.privacyMode && this.tabRenameManager) {
                        this.tabRenameManager.updateTabName(true);
                    }
                });

                privacyTitleItem.appendChild(privacyTitleInfo);
                privacyTitleItem.appendChild(privacyTitleInput);
                tabSettingsContainer.appendChild(privacyTitleItem);

                // Define status update function (similar to renameInterval processing)
                const updatePrivacyTitleState = () => {
                    const isEnabled = this.settings.tabSettings.privacyMode;
                    privacyTitleInput.disabled = !isEnabled;
                    privacyTitleItem.style.opacity = isEnabled ? '1' : '0.5';
                    privacyTitleItem.style.pointerEvents = isEnabled ? 'auto' : 'none';
                };

                // initialization state
                updatePrivacyTitleState();

                // Bind privacy mode switch click event
                privacyToggle.addEventListener('click', () => {
                    this.settings.tabSettings.privacyMode = !this.settings.tabSettings.privacyMode;
                    privacyToggle.classList.toggle('active', this.settings.tabSettings.privacyMode);
                    this.saveSettings();
                    if (this.tabRenameManager) this.tabRenameManager.updateTabName(true);
                    // Update disguise title item status
                    updatePrivacyTitleState();
                    showToast(this.settings.tabSettings.privacyMode ? '🔒 ' + this.t('settingOn') : '🔓 ' + this.t('settingOff'));
                });
            }

            
                // 6.10 Smart Enter Option (smartEnter)
                const smartEnterItem = createElement('div', { className: 'setting-item' });
                const smartEnterInfo = createElement('div', { className: 'setting-item-info' });
                smartEnterInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('smartEnterLabel')));
                smartEnterInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('smartEnterDesc')));

                const smartEnterToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.tabSettings?.smartEnter ? ' active' : ''),
                    id: 'toggle-smart-enter',
                });
                smartEnterToggle.addEventListener('click', () => {
                    this.settings.tabSettings.smartEnter = !this.settings.tabSettings.smartEnter;
                    smartEnterToggle.classList.toggle('active', this.settings.tabSettings.smartEnter);
                    this.saveSettings();
                    showToast(this.settings.tabSettings.smartEnter ? this.t('settingOn') : this.t('settingOff'));
                });

                smartEnterItem.appendChild(smartEnterInfo);
                smartEnterItem.appendChild(smartEnterToggle);
                tabSettingsContainer.appendChild(smartEnterItem);

                // 6.11 Scroll Button Option (showScrollBtn)
                const scrollBtnItem = createElement('div', { className: 'setting-item' });
                const scrollBtnInfo = createElement('div', { className: 'setting-item-info' });
                scrollBtnInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('showScrollBtnLabel')));
                scrollBtnInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('showScrollBtnDesc')));

                const scrollBtnToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.tabSettings?.showScrollBtn ? ' active' : ''),
                    id: 'toggle-show-scroll-btn',
                });
                scrollBtnToggle.addEventListener('click', () => {
                    this.settings.tabSettings.showScrollBtn = !this.settings.tabSettings.showScrollBtn;
                    scrollBtnToggle.classList.toggle('active', this.settings.tabSettings.showScrollBtn);
                    this.saveSettings();
                    if (this.smartEnterManager) {
                        this.smartEnterManager.toggleScrollButton();
                    }
                    showToast(this.settings.tabSettings.showScrollBtn ? this.t('settingOn') : this.t('settingOff'));
                });

                scrollBtnItem.appendChild(scrollBtnInfo);
                scrollBtnItem.appendChild(scrollBtnToggle);
                tabSettingsContainer.appendChild(scrollBtnItem);

                // 6.12 Hide Disclaimer Option (hideDisclaimer)
                const hideDisclaimerItem = createElement('div', { className: 'setting-item' });
                const hideDisclaimerInfo = createElement('div', { className: 'setting-item-info' });
                hideDisclaimerInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('hideDisclaimerLabel')));
                hideDisclaimerInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('hideDisclaimerDesc')));

                const hideDisclaimerToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.tabSettings?.hideDisclaimer ? ' active' : ''),
                    id: 'toggle-hide-disclaimer',
                });
                hideDisclaimerToggle.addEventListener('click', () => {
                    this.settings.tabSettings.hideDisclaimer = !this.settings.tabSettings.hideDisclaimer;
                    hideDisclaimerToggle.classList.toggle('active', this.settings.tabSettings.hideDisclaimer);
                    this.saveSettings();
                    if (this.smartEnterManager) {
                        this.smartEnterManager.toggleDisclaimer();
                    }
                    showToast(this.settings.tabSettings.hideDisclaimer ? this.t('settingOn') : this.t('settingOff'));
                });

                hideDisclaimerItem.appendChild(hideDisclaimerInfo);
                hideDisclaimerItem.appendChild(hideDisclaimerToggle);
                tabSettingsContainer.appendChild(hideDisclaimerItem);

                // 6.13 Aggressive Paste Focus Option (pasteFocusFix)
                const pasteFocusItem = createElement('div', { className: 'setting-item' });
                const pasteFocusInfo = createElement('div', { className: 'setting-item-info' });
                pasteFocusInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('pasteFocusFixLabel')));
                pasteFocusInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('pasteFocusFixDesc')));

                const pasteFocusToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.tabSettings?.pasteFocusFix ? ' active' : ''),
                    id: 'toggle-paste-focus-fix',
                });
                pasteFocusToggle.addEventListener('click', () => {
                    this.settings.tabSettings.pasteFocusFix = !this.settings.tabSettings.pasteFocusFix;
                    pasteFocusToggle.classList.toggle('active', this.settings.tabSettings.pasteFocusFix);
                    this.saveSettings();
                    showToast(this.settings.tabSettings.pasteFocusFix ? this.t('settingOn') : this.t('settingOff'));
                });

                pasteFocusItem.appendChild(pasteFocusInfo);
                pasteFocusItem.appendChild(pasteFocusToggle);
                tabSettingsContainer.appendChild(pasteFocusItem);

                const tabSettingsSection = this.createCollapsibleSection(this.t('tabSettingsTitle'), tabSettingsContainer, { defaultExpanded: false });

            // Content settings
            const exportContainer = createElement('div', {});

            // Watermark removal switch
            const watermarkRemovalItem = createElement('div', { className: 'setting-item' });
            const watermarkRemovalInfo = createElement('div', { className: 'setting-item-info' });
            watermarkRemovalInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('watermarkRemovalLabel')));
            watermarkRemovalInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('watermarkRemovalDesc')));

            const watermarkRemovalToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.watermarkRemoval ? ' active' : ''),
                id: 'toggle-watermark-removal',
            });
            watermarkRemovalToggle.addEventListener('click', () => {
                this.settings.watermarkRemoval = !this.settings.watermarkRemoval;
                watermarkRemovalToggle.classList.toggle('active', this.settings.watermarkRemoval);
                this.saveSettings();
                // Start or stop watermark removal based on settings
                if (this.watermarkRemover) {
                    if (this.settings.watermarkRemoval) {
                        this.watermarkRemover.start();
                    } else {
                        this.watermarkRemover.stop();
                    }
                }
                showToast(this.settings.watermarkRemoval ? this.t('settingOn') : this.t('settingOff'));
            });
            watermarkRemovalItem.appendChild(watermarkRemovalInfo);
            watermarkRemovalItem.appendChild(watermarkRemovalToggle);
            exportContainer.appendChild(watermarkRemovalItem);

            // Base64 image export switch
            const base64ExportItem = createElement('div', { className: 'setting-item' });
            const base64ExportInfo = createElement('div', { className: 'setting-item-info' });
            base64ExportInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('exportImagesToBase64Label')));
            base64ExportInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('exportImagesToBase64Desc')));

            const base64ExportToggle = createElement('div', {
                // Default is false
                className: 'setting-toggle' + (this.settings.conversations?.exportImagesToBase64 ? ' active' : ''),
                id: 'toggle-export-base64',
            });
            base64ExportToggle.addEventListener('click', () => {
                if (!this.settings.conversations) this.settings.conversations = {};
                // Toggle logic
                const currentVal = !!this.settings.conversations.exportImagesToBase64;
                this.settings.conversations.exportImagesToBase64 = !currentVal;
                base64ExportToggle.classList.toggle('active', this.settings.conversations.exportImagesToBase64);
                this.saveSettings();
                showToast(this.settings.conversations.exportImagesToBase64 ? this.t('settingOn') : this.t('settingOff'));
            });

            base64ExportItem.appendChild(base64ExportInfo);
            base64ExportItem.appendChild(base64ExportToggle);
            exportContainer.appendChild(base64ExportItem);

            // Double-click the copy formula switch (only displayed in Gemini standard version)
            const isNonBusinessGemini = !location.host.includes('business');
            if (isNonBusinessGemini) {
                // Initialize default values (double-click to copy the formula is enabled by default)
                if (this.settings.formulaCopyEnabled === undefined) {
                    this.settings.formulaCopyEnabled = true;
                }
                if (this.settings.formulaDelimiterEnabled === undefined) {
                    this.settings.formulaDelimiterEnabled = true;
                }

                const formulaCopyItem = createElement('div', { className: 'setting-item' });
                const formulaCopyInfo = createElement('div', { className: 'setting-item-info' });
                formulaCopyInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('formulaCopyLabel')));
                formulaCopyInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('formulaCopyDesc')));

                const formulaCopyToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.formulaCopyEnabled ? ' active' : ''),
                    id: 'toggle-formula-copy',
                });

                formulaCopyItem.appendChild(formulaCopyInfo);
                formulaCopyItem.appendChild(formulaCopyToggle);
                exportContainer.appendChild(formulaCopyItem);

                // separator switch
                const delimiterItem = createElement('div', { className: 'setting-item' });
                const delimiterInfo = createElement('div', { className: 'setting-item-info' });
                delimiterInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('formulaDelimiterLabel')));
                delimiterInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('formulaDelimiterDesc')));

                const delimiterToggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.formulaDelimiterEnabled ? ' active' : ''),
                    id: 'toggle-formula-delimiter',
                });

                delimiterItem.appendChild(delimiterInfo);
                delimiterItem.appendChild(delimiterToggle);
                exportContainer.appendChild(delimiterItem);

                // Linkage logic: update separator switch availability based on formula copy switch status
                const updateDelimiterState = () => {
                    const isEnabled = this.settings.formulaCopyEnabled;
                    delimiterToggle.style.opacity = isEnabled ? '1' : '0.4';
                    delimiterToggle.style.pointerEvents = isEnabled ? 'auto' : 'none';
                    delimiterItem.style.opacity = isEnabled ? '1' : '0.5';
                };
                updateDelimiterState();

                // Formula copy switch click event
                formulaCopyToggle.addEventListener('click', () => {
                    this.settings.formulaCopyEnabled = !this.settings.formulaCopyEnabled;
                    formulaCopyToggle.classList.toggle('active', this.settings.formulaCopyEnabled);
                    this.saveSettings();
                    // Real-time switching function
                    if (this.settings.formulaCopyEnabled) {
                        this.copyManager.initFormulaCopy();
                    } else {
                        this.copyManager.destroyFormulaCopy();
                    }
                    // Update separator switch state
                    updateDelimiterState();
                    showToast(this.settings.formulaCopyEnabled ? this.t('settingOn') : this.t('settingOff'));
                });

                // separator switch click event
                delimiterToggle.addEventListener('click', () => {
                    if (!this.settings.formulaCopyEnabled) return; // Prevent clicking in disabled state
                    this.settings.formulaDelimiterEnabled = !this.settings.formulaDelimiterEnabled;
                    delimiterToggle.classList.toggle('active', this.settings.formulaDelimiterEnabled);
                    this.saveSettings();
                    showToast(this.settings.formulaDelimiterEnabled ? this.t('settingOn') : this.t('settingOff'));
                });
            }

            // Table copy Markdown switch (common function, supported by both versions)
            // Initialize default value
            if (this.settings.tableCopyEnabled === undefined) {
                this.settings.tableCopyEnabled = true;
            }

            const tableCopyItem = createElement('div', { className: 'setting-item' });
            const tableCopyInfo = createElement('div', { className: 'setting-item-info' });
            tableCopyInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('tableCopyLabel')));
            tableCopyInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('tableCopyDesc')));

            const tableCopyToggle = createElement('div', {
                className: 'setting-toggle' + (this.settings.tableCopyEnabled ? ' active' : ''),
                id: 'toggle-table-copy',
            });
            tableCopyToggle.addEventListener('click', () => {
                this.settings.tableCopyEnabled = !this.settings.tableCopyEnabled;
                tableCopyToggle.classList.toggle('active', this.settings.tableCopyEnabled);
                this.saveSettings();
                // Real-time switching function
                if (this.settings.tableCopyEnabled) {
                    this.copyManager.initTableCopy();
                } else {
                    this.copyManager.destroyTableCopy();
                }
                showToast(this.settings.tableCopyEnabled ? this.t('settingOn') : this.t('settingOff'));
            });

            tableCopyItem.appendChild(tableCopyInfo);
            tableCopyItem.appendChild(tableCopyToggle);
            exportContainer.appendChild(tableCopyItem);

            // Gemini exclusive settings
            const isStandardGemini = this.siteAdapter instanceof GeminiAdapter;
            if (isStandardGemini) {
                // Markdown bold repair switch
                const mdFixSettings = GM_getValue(SETTING_KEYS.MARKDOWN_FIX, DEFAULT_MARKDOWN_FIX_SETTINGS);

                const mdFixItem = createElement('div', { className: 'setting-item' });
                const mdFixInfo = createElement('div', { className: 'setting-item-info' });
                mdFixInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('markdownFixLabel')));
                mdFixInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('markdownFixDesc')));

                const mdFixToggle = createElement('div', {
                    className: 'setting-toggle' + (mdFixSettings.enabled ? ' active' : ''),
                    id: 'toggle-markdown-fix',
                });
                mdFixToggle.addEventListener('click', () => {
                    mdFixSettings.enabled = !mdFixSettings.enabled;
                    mdFixToggle.classList.toggle('active', mdFixSettings.enabled);
                    GM_setValue(SETTING_KEYS.MARKDOWN_FIX, mdFixSettings);

                    // real time switching
                    if (mdFixSettings.enabled) {
                        if (!this.markdownFixer) {
                            this.markdownFixer = new MarkdownFixer();
                        }
                        this.markdownFixer.start();
                    } else {
                        this.markdownFixer?.stop();
                    }

                    showToast(mdFixSettings.enabled ? this.t('settingOn') : this.t('settingOff'));
                });

                mdFixItem.appendChild(mdFixInfo);
                mdFixItem.appendChild(mdFixToggle);
                exportContainer.appendChild(mdFixItem);
            }

            const contentAndExportSection = this.createCollapsibleSection(this.t('contentExportSettingsTitle'), exportContainer, { defaultExpanded: false });

            //  Other settings
            const otherSettingsContainer = createElement('div', {});

            // Gemini Business exclusive settings
            if (this.siteAdapter instanceof GeminiBusinessAdapter) {
                const clearItem = createElement('div', { className: 'setting-item' });
                const clearInfo = createElement('div', { className: 'setting-item-info' });
                clearInfo.appendChild(createElement('div', { className: 'setting-item-label' }, this.t('clearOnSendLabel')));
                clearInfo.appendChild(createElement('div', { className: 'setting-item-desc' }, this.t('clearOnSendDesc')));
                const toggle = createElement('div', {
                    className: 'setting-toggle' + (this.settings.clearTextareaOnSend ? ' active' : ''),
                    id: 'toggle-clear-on-send',
                });
                toggle.addEventListener('click', () => {
                    this.settings.clearTextareaOnSend = !this.settings.clearTextareaOnSend;
                    toggle.classList.toggle('active', this.settings.clearTextareaOnSend);
                    this.saveSettings();
                    showToast(this.settings.clearTextareaOnSend ? this.t('settingOn') : this.t('settingOff'));
                });
                clearItem.appendChild(clearInfo);
                clearItem.appendChild(toggle);
                otherSettingsContainer.appendChild(clearItem);
            }

            const otherSettingsSection = this.createCollapsibleSection(this.t('otherSettingsTitle'), otherSettingsContainer, { defaultExpanded: false });

            // 1. General settings (language) - added above
            // 2. Panel settings (New)
            content.appendChild(panelSettingsSection);
            // 3. Interface layout
            content.appendChild(layoutSection);
            // 3.5. Session settings
            content.appendChild(convSettingsSection);
            // Content settings
            content.appendChild(contentAndExportSection);
            // 4. Tab settings
            if (tabSettingsSection) content.appendChild(tabSettingsSection);
            // 5. Reading navigation
            content.appendChild(anchorSection);
            // 6. Outline settings
            content.appendChild(outlineSettingsSection);
            // 7. Page display
            content.appendChild(widthSection);
            // 8. Model lock
            if (lockSection) content.appendChild(lockSection);

            // last: other settings
            content.appendChild(otherSettingsSection);

            container.appendChild(content);
        }

        togglePanel() {
            const panel = document.getElementById('gemini-helper-panel');
            const quickBtnGroup = document.getElementById('quick-btn-group');
            const toggleBtn = document.getElementById('toggle-panel');
            this.isCollapsed = !this.isCollapsed;

            if (this.isCollapsed) {
                // Hide trigger bar when collapsed (if present)
                this.hideEdgeTrigger();
                panel.classList.add('collapsed');
                if (quickBtnGroup) quickBtnGroup.classList.add('collapsed');
                if (toggleBtn) toggleBtn.textContent = '+';
            } else {
                // When expanding the panel, if it is in the edge snap state, temporarily display the panel (keep edgeSnapState for mouseleave recovery)
                if (this.edgeSnapState) {
                    panel.classList.remove('edge-snapped-left', 'edge-snapped-right');
                    this.hideEdgeTrigger();
                }
                panel.classList.remove('collapsed');
                if (quickBtnGroup) quickBtnGroup.classList.remove('collapsed');
                if (toggleBtn) toggleBtn.textContent = '−';
            }
        }

        // ==================== Auto-Resume & Anchor Logic ====================

        // Resume reading history (Auto-Resume)
        async restoreReadingProgress() {
            // Pass showToast to manager to show loading progress
            const success = await this.readingProgressManager.restoreProgress((msg) => showToast(msg));

            const onRestorationComplete = () => {
                // Start recording with a little delay to avoid interference such as inertial scrolling and ensure that subsequent user scrolling can be recorded correctly.
                // Use restartRecording instead of startRecording to ensure the scroll container is rebound when switching sessions
                setTimeout(() => {
                    this.readingProgressManager.restartRecording();
                }, 500);
            };

            if (success) {
                // The recovery is successful, and the recovered position is set as the "initial anchor point"
                const restoredTop = this.readingProgressManager.restoredTop;
                if (restoredTop !== undefined) {
                    this.anchorManager.setAnchor(restoredTop);
                }
                showToast(this.t('restoredPosition'));
            }

            // Regardless of success or failure, the record will be turned on in the end.
            onRestorationComplete();
        }

        // Clear expired reading history
        cleanupReadingHistory() {
            this.readingProgressManager.cleanup();
        }

        // Anchor button click (Back functionality)
        handleAnchorClick() {
            // Cancel a history load in progress
            this.historyLoader.abort();
            if (this.anchorManager.hasAnchor()) {
                this.anchorManager.backToAnchor();
                showToast(this.t('jumpToAnchor'));
            } else {
                showToast(this.t('noReadingAnchor'));
            }
        }

        // Update anchor button state (UI)
        updateAnchorButtonState(hasAnchor) {
            [document.getElementById('quick-anchor-btn'), document.getElementById('scroll-anchor-btn')].forEach((btn) => {
                if (btn) {
                    if (hasAnchor) {
                        btn.style.opacity = '1';
                        btn.style.cursor = 'pointer';
                        btn.title = this.t('jumpToAnchor');
                    } else {
                        btn.style.opacity = '0.4';
                        btn.style.cursor = 'default';
                        btn.title = 'No anchor point';
                    }
                }
            });
        }

        // Scroll to top of page
        scrollToTop() {
            // When you click to go to the top, the current position is automatically recorded as the anchor point.
            this.anchorManager.setAnchor(this.scrollManager.scrollTop);

            const container = this.scrollManager.container;
            if (!container) {
                // When the container does not exist, the original logic is followed
                this.historyLoader.loadAllAndScrollTop();
                return;
            }

            // Detect whether Flutter is in graphic and text mode
            const isFlutterView = container.tagName?.toLowerCase().startsWith('flt-');

            if (isFlutterView) {
                // Flutter with pictures and text: Use circular scrolling to ensure you really reach the top
                // transform: scale() will cause scrollTop setting to be inaccurate
                const scrollStep = () => {
                    const before = container.scrollTop;
                    container.scrollTop = 0;
                    // If the scroll position is still changing, continue scrolling
                    if (container.scrollTop < before) {
                        requestAnimationFrame(scrollStep);
                    }
                };
                scrollStep();
            } else {
                // Normal mode: loads the entire history and scrolls to the true top
                this.historyLoader.loadAllAndScrollTop();
            }
        }

        // Scroll to bottom of page
        scrollToBottom() {
            // Cancel a history load in progress
            this.historyLoader.abort();
            // When you click to go to the bottom, the current position is automatically recorded as the anchor point.
            this.anchorManager.setAnchor(this.scrollManager.scrollTop);

            const container = this.scrollManager.container;
            if (!container) return;

            // Detect whether it is in Flutter graphic mode (with transform: scale scaling)
            // In this mode, the value reported by scrollHeight may be inaccurate
            const isFlutterView = container.tagName?.toLowerCase().startsWith('flt-');

            if (isFlutterView) {
                // Flutter with pictures and text: Use circular scrolling to ensure you really hit the bottom
                // transform: scale() will cause scrollHeight to not match the actual scroll distance
                const scrollStep = () => {
                    const before = container.scrollTop;
                    const hadBypass = container.__ghBypassLock;
                    container.__ghBypassLock = true;
                    container.scrollTop = container.scrollHeight;
                    if (!hadBypass) delete container.__ghBypassLock;
                    // If the scroll position is still changing, continue scrolling
                    if (container.scrollTop > before) {
                        requestAnimationFrame(scrollStep);
                    }
                };
                scrollStep();
            } else {
                // Normal mode: direct scrolling
                this.scrollManager.scrollTo({ top: this.scrollManager.scrollHeight, behavior: 'smooth', __bypassLock: true });
            }
        }

        // ========== Edge adsorption function method ==========

        // snap to edge
        snapToEdge(edge) {
            const panel = document.getElementById('gemini-helper-panel');
            if (!panel) return;

            // Remove existing adsorption classes
            panel.classList.remove('edge-snapped-left', 'edge-snapped-right');

            // Add the adsorption class corresponding to the edge
            panel.classList.add(`edge-snapped-${edge}`);
            this.edgeSnapState = edge;

            // Show trigger bar
            this.showEdgeTrigger(edge);
        }

        // Cancel adsorption
        unsnap() {
            const panel = document.getElementById('gemini-helper-panel');
            if (!panel) return;

            panel.classList.remove('edge-snapped-left', 'edge-snapped-right');
            this.edgeSnapState = null;

            // Hide trigger bar
            this.hideEdgeTrigger();
        }

        // Show edge trigger bar
        showEdgeTrigger(edge) {
            // Remove the existing trigger bar first
            this.hideEdgeTrigger();

            const trigger = createElement('div', {
                className: `edge-snap-trigger ${edge} visible`,
                id: 'edge-snap-trigger',
            });

            // Click the trigger bar to temporarily display the panel (keep edgeSnapState for mouseleave recovery)
            trigger.addEventListener('click', () => {
                const panel = document.getElementById('gemini-helper-panel');
                if (panel) {
                    panel.classList.remove('edge-snapped-left', 'edge-snapped-right');
                }
                this.hideEdgeTrigger();
            });

            document.body.appendChild(trigger);
        }

        // Hide edge trigger bar
        hideEdgeTrigger() {
            const trigger = document.getElementById('edge-snap-trigger');
            if (trigger) {
                trigger.remove();
            }
        }

        // ========== Manual anchor function method ==========

        // Set manual anchor points
        setAnchorManually() {
            this.savedAnchorTop = this.scrollManager.scrollTop;
            this.showAnchorMarker(this.savedAnchorTop);
            this.updateManualAnchorButtonState(true);
            showToast(this.t('setAnchorToast'));
        }

        // Return to manual anchor point
        backToManualAnchor() {
            if (this.savedAnchorTop !== null) {
                const container = this.scrollManager.container;
                const targetTop = this.savedAnchorTop;

                // Detect whether Flutter is in graphic and text mode
                const isFlutterView = container?.tagName?.toLowerCase().startsWith('flt-');

                if (isFlutterView && container) {
                    // Flutter with pictures and text: directly set scrollTop
                    // Since the anchor points are saved and restored using the same coordinate system, they can be set directly.
                    const hadBypass = container.__ghBypassLock;
                    container.__ghBypassLock = true;
                    container.scrollTop = targetTop;
                    if (!hadBypass) delete container.__ghBypassLock;
                } else {
                    // Normal mode: smooth scrolling
                    this.scrollManager.scrollTo({ top: targetTop, behavior: 'smooth', __bypassLock: true });
                }
                showToast(this.t('backToAnchor'));
            } else {
                showToast(this.t('noAnchor'));
            }
        }

        // Clear manual anchor points
        clearAnchorManually() {
            this.savedAnchorTop = null;
            this.hideAnchorMarker();
            this.updateManualAnchorButtonState(false);
            showToast(this.t('clearAnchorToast'));
        }

        // Show anchor mark
        showAnchorMarker(scrollTop) {
            // Remove existing tags first
            this.hideAnchorMarker();

            const container = this.scrollManager.container;
            if (!container) return;

            // Make sure the container has position positioning
            const containerStyle = window.getComputedStyle(container);
            if (containerStyle.position === 'static') {
                container.style.position = 'relative';
            }

            const marker = createElement('div', {
                className: 'manual-anchor-marker',
                id: 'manual-anchor-marker',
                style: `top: ${scrollTop}px;`,
            });

            container.appendChild(marker);
        }

        // Hide anchor tag
        hideAnchorMarker() {
            const marker = document.getElementById('manual-anchor-marker');
            if (marker) {
                marker.remove();
            }
        }

        // Update manual anchor button state
        updateManualAnchorButtonState(hasAnchor) {
            const backBtn = document.getElementById('manual-anchor-back-btn');
            if (backBtn) {
                if (hasAnchor) {
                    backBtn.classList.add('has-anchor');
                    backBtn.title = this.t('backToAnchor');
                } else {
                    backBtn.classList.remove('has-anchor');
                    backBtn.title = this.t('noAnchor');
                }
            }
        }

        refreshCategories() {
            const container = document.getElementById('prompt-categories');
            if (!container) return;
            const categories = this.getCategories();
            clearElement(container);
            container.appendChild(
                createElement(
                    'span',
                    {
                        className: 'category-tag active',
                        'data-category': 'all',
                    },
                    this.t('allCategory'),
                ),
            );
            categories.forEach((cat) => {
                container.appendChild(createElement('span', { className: 'category-tag', 'data-category': cat }, cat));
            });
            // Add category management button
            const manageBtn = createElement(
                'button',
                {
                    className: 'category-manage-btn',
                    title: this.t('categoryManage'),
                },
                this.t('manageCategory'),
            );
            manageBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showCategoryModal();
            });
            container.appendChild(manageBtn);
        }

        // Show category management pop-up window
        showCategoryModal() {
            const categories = this.getCategories();
            const modal = createElement('div', { className: 'prompt-modal' });
            const modalContent = createElement('div', { className: 'prompt-modal-content category-modal-content' });

            const modalHeader = createElement('div', { className: 'prompt-modal-header' }, this.t('categoryManage'));
            modalContent.appendChild(modalHeader);

            const categoryList = createElement('div', { className: 'category-list' });

            if (categories.length === 0) {
                categoryList.appendChild(createElement('div', { className: 'category-empty' }, this.t('categoryEmpty')));
            } else {
                categories.forEach((cat) => {
                    const count = this.prompts.filter((p) => p.category === cat).length;
                    const item = createElement('div', { className: 'category-item' });

                    const info = createElement('div', { className: 'category-item-info' });
                    info.appendChild(createElement('span', { className: 'category-item-name' }, cat));
                    info.appendChild(createElement('span', { className: 'category-item-count' }, `${count} prompts`));

                    const actions = createElement('div', { className: 'category-item-actions' });
                    const renameBtn = createElement('button', { className: 'category-action-btn rename' }, this.t('rename'));
                    const deleteBtn = createElement('button', { className: 'category-action-btn delete' }, this.t('delete'));

                    renameBtn.addEventListener('click', () => {
                        const newName = window.prompt(this.t('newCategoryName'), cat);
                        if (newName && newName.trim() && newName !== cat) {
                            this.renameCategory(cat, newName.trim());
                            modal.remove();
                            this.showCategoryModal();
                        }
                    });

                    deleteBtn.addEventListener('click', () => {
                        if (confirm(this.t('confirmDeleteCategory'))) {
                            this.deleteCategory(cat);
                            modal.remove();
                            this.showCategoryModal();
                        }
                    });

                    actions.appendChild(renameBtn);
                    actions.appendChild(deleteBtn);
                    item.appendChild(info);
                    item.appendChild(actions);
                    categoryList.appendChild(item);
                });
            }

            modalContent.appendChild(categoryList);

            const btnGroup = createElement('div', { className: 'prompt-modal-btns' });
            const closeBtn = createElement('button', { className: 'prompt-modal-btn secondary' }, this.t('cancel'));
            closeBtn.addEventListener('click', () => modal.remove());
            btnGroup.appendChild(closeBtn);
            modalContent.appendChild(btnGroup);

            modal.appendChild(modalContent);
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.remove();
            });
            document.body.appendChild(modal);
        }

        // Rename category
        renameCategory(oldName, newName) {
            this.prompts.forEach((p) => {
                if (p.category === oldName) {
                    p.category = newName;
                }
            });
            this.savePrompts();
            this.refreshCategories();
            this.refreshPromptList();
            showToast(this.t('categoryRenamedSuccess', { newName }));
        }

        // Delete categories (move related prompt words to "Uncategorized")
        deleteCategory(name) {
            this.prompts.forEach((p) => {
                if (p.category === name) {
                    p.category = this.t('uncategorized');
                }
            });
            this.savePrompts();
            this.refreshCategories();
            this.refreshPromptList();
            showToast(this.t('categoryDeletedSuccess', { name }));
        }

        refreshPromptList(filter = '') {
            const container = document.getElementById('prompt-list');
            if (!container) return;
            const activeCategory = document.querySelector('.category-tag.active')?.dataset.category || 'all';
            let filteredPrompts = this.prompts;

            if (activeCategory !== 'all') filteredPrompts = filteredPrompts.filter((p) => p.category === activeCategory);
            if (filter) filteredPrompts = filteredPrompts.filter((p) => p.title.toLowerCase().includes(filter.toLowerCase()) || p.content.toLowerCase().includes(filter.toLowerCase()));

            clearElement(container);

            if (filteredPrompts.length === 0) {
                container.appendChild(createElement('div', { style: 'text-align: center; padding: 20px; color: #9ca3af;' }, this.t('noPrompts')));
                return;
            }

            filteredPrompts.forEach((prompt, index) => {
                const item = createElement('div', {
                    className: 'prompt-item',
                    draggable: 'false',
                    style: 'user-select: none;',
                });
                item.dataset.promptId = prompt.id;
                item.dataset.index = index;
                if (this.selectedPrompt?.id === prompt.id) item.classList.add('selected');

                const itemHeader = createElement('div', { className: 'prompt-item-header' });
                itemHeader.appendChild(createElement('div', { className: 'prompt-item-title' }, prompt.title));
                itemHeader.appendChild(createElement('span', { className: 'prompt-item-category' }, prompt.category || this.t('uncategorized')));

                const itemContent = createElement('div', { className: 'prompt-item-content' }, prompt.content);
                const itemActions = createElement('div', { className: 'prompt-item-actions' });
                const dragBtn = createElement(
                    'button',
                    {
                        className: 'prompt-action-btn drag-prompt',
                        'data-id': prompt.id,
                        title: 'Drag to reorder',
                    },
                    '☰',
                );
                dragBtn.style.cursor = 'grab';

                // Allow dragging only when drag button is pressed
                dragBtn.addEventListener('mousedown', () => {
                    item.setAttribute('draggable', 'true');
                    // Monitor global mouse release and restore non-dragability
                    const upHandler = () => {
                        item.setAttribute('draggable', 'false');
                        window.removeEventListener('mouseup', upHandler);
                    };
                    window.addEventListener('mouseup', upHandler);
                });

                itemActions.appendChild(dragBtn);
                itemActions.appendChild(
                    createElement(
                        'button',
                        {
                            className: 'prompt-action-btn copy-prompt',
                            'data-id': prompt.id,
                            title: 'Copy',
                        },
                        '📋',
                    ),
                );
                itemActions.appendChild(
                    createElement(
                        'button',
                        {
                            className: 'prompt-action-btn edit-prompt',
                            'data-id': prompt.id,
                            title: 'Edit',
                        },
                        '✏',
                    ),
                );
                itemActions.appendChild(
                    createElement(
                        'button',
                        {
                            className: 'prompt-action-btn delete-prompt',
                            'data-id': prompt.id,
                            title: 'Delete',
                        },
                        '🗑',
                    ),
                );

                item.appendChild(itemHeader);
                item.appendChild(itemContent);
                item.appendChild(itemActions);

                item.addEventListener('click', (e) => {
                    if (!e.target.closest('.prompt-item-actions')) this.selectPrompt(prompt, item);
                });

                // Drag event handling
                item.addEventListener('dragstart', (e) => {
                    item.classList.add('dragging');
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/html', item.innerHTML);
                });

                item.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    const draggingItem = container.querySelector('.dragging');
                    if (draggingItem && draggingItem !== item) {
                        const rect = item.getBoundingClientRect();
                        const midpoint = rect.top + rect.height / 2;
                        if (e.clientY < midpoint) {
                            container.insertBefore(draggingItem, item);
                        } else {
                            container.insertBefore(draggingItem, item.nextSibling);
                        }
                    }
                });

                item.addEventListener('dragend', () => {
                    item.classList.remove('dragging');
                    item.setAttribute('draggable', 'false'); // Resume immediately after dragging
                    this.updatePromptOrder();
                });

                container.appendChild(item);
            });
        }

        // Update prompt word order
        updatePromptOrder() {
            const container = document.getElementById('prompt-list');
            const items = Array.from(container.querySelectorAll('.prompt-item'));
            const newOrder = items.map((item) => item.dataset.promptId);

            // Rearrange prompts array
            const orderedPrompts = [];
            newOrder.forEach((id) => {
                const prompt = this.prompts.find((p) => p.id === id);
                if (prompt) orderedPrompts.push(prompt);
            });

            this.prompts = orderedPrompts;
            this.savePrompts();
            showToast(this.t('orderUpdated'));
        }

        selectPrompt(prompt, itemElement) {
            if (this.isScrolling) {
                showToast(this.t('scrolling'));
                return;
            }
            this.selectedPrompt = prompt;
            document.querySelectorAll('.prompt-item').forEach((item) => item.classList.remove('selected'));
            itemElement.classList.add('selected');

            // Display the current prompt word floating bar
            const selectedBar = document.querySelector('.selected-prompt-bar');
            const selectedText = document.getElementById('selected-prompt-text');
            if (selectedBar && selectedText) {
                selectedText.textContent = prompt.title;
                selectedBar.classList.add('show');
            }

            // Insert content first
            this.insertPromptToTextarea(prompt.content);
            showToast(`${this.t('inserted')}: ${prompt.title}`);

            // Delay the update of the floating bar position multiple times to ensure that the height of the input box is completely updated
            // Quick response for the first time, followed by compensation
            [50, 200, 400, 1200].forEach((delay) => {
                setTimeout(() => {
                    this.updateSelectedBarPosition();
                }, delay);
            });
        }

        insertPromptToTextarea(promptContent) {
            if (this.isScrolling) {
                showToast(this.t('promptScrolling'));
                return;
            }
            const promiseOrResult = this.siteAdapter.insertPrompt(promptContent);

            // Handling asynchronous returns (Gemini Business is asynchronous)
            if (promiseOrResult instanceof Promise) {
                promiseOrResult.then((success) => {
                    if (!success) {
                        showToast(this.t('noTextarea'));
                        // Try finding again
                        this.siteAdapter.findTextarea();
                    }
                });
            } else if (!promiseOrResult) {
                showToast(this.t('noTextarea'));
                this.siteAdapter.findTextarea();
            }
        }

        clearSelectedPrompt() {
            this.selectedPrompt = null;
            document.querySelector('.selected-prompt-bar')?.classList.remove('show');
            document.querySelectorAll('.prompt-item').forEach((item) => item.classList.remove('selected'));
        }

        // Dynamically update the position of the floating bar (based on the position of the input box container)
        updateSelectedBarPosition() {
            const bar = document.querySelector('.selected-prompt-bar');
            const textarea = this.siteAdapter?.textarea;

            if (!bar) return;

            // If there is no input box reference or the input box is not in the DOM, use the default position
            if (!textarea || !textarea.isConnected) {
                bar.style.bottom = '120px';
                return;
            }

            // Find the container of the input box: traverse upward to find the element with a border (the Gemini input box container has a rounded border)
            let inputContainer = textarea;
            let parent = textarea.parentElement;
            for (let i = 0; i < 10 && parent && parent !== document.body; i++) {
                const style = window.getComputedStyle(parent);
                // Find containers with borders or rounded corners
                if (style.borderRadius && parseFloat(style.borderRadius) > 0) {
                    inputContainer = parent;
                    break;
                }
                parent = parent.parentElement;
            }

            const containerRect = inputContainer.getBoundingClientRect();
            const viewportHeight = window.innerHeight;

            // The floating bar is displayed above the input container, maintaining 20px spacing
            const desiredBottom = viewportHeight - containerRect.top + 20;

            // Make sure it's not too close to the top (minimum 50px from top), nor too close to the bottom
            const clampedBottom = Math.max(50, Math.min(desiredBottom, viewportHeight - 50));
            bar.style.bottom = clampedBottom + 'px';
        }

        showEditModal(prompt = null) {
            const isEdit = prompt !== null;
            const modal = createElement('div', { className: 'prompt-modal' });
            const modalContent = createElement('div', { className: 'prompt-modal-content' });

            const modalHeader = createElement('div', { className: 'prompt-modal-header' }, isEdit ? this.t('editPrompt') : this.t('addNewPrompt'));

            const titleGroup = createElement('div', { className: 'prompt-form-group' });
            titleGroup.appendChild(createElement('label', { className: 'prompt-form-label' }, this.t('title')));
            const titleInput = createElement('input', {
                className: 'prompt-form-input',
                type: 'text',
                value: isEdit ? prompt.title : '',
            });
            titleGroup.appendChild(titleInput);

            const categoryGroup = createElement('div', { className: 'prompt-form-group' });
            categoryGroup.appendChild(createElement('label', { className: 'prompt-form-label' }, this.t('category')));
            const categoryInput = createElement('input', {
                className: 'prompt-form-input',
                type: 'text',
                value: isEdit ? prompt.category || '' : '',
                placeholder: this.t('categoryPlaceholder'),
            });
            categoryGroup.appendChild(categoryInput);

            const contentGroup = createElement('div', { className: 'prompt-form-group' });
            contentGroup.appendChild(createElement('label', { className: 'prompt-form-label' }, this.t('content')));
            const contentTextarea = createElement('textarea', { className: 'prompt-form-textarea' });
            contentTextarea.value = isEdit ? prompt.content : '';
            contentGroup.appendChild(contentTextarea);

            const modalActions = createElement('div', { className: 'prompt-modal-actions' });
            const cancelBtn = createElement('button', { className: 'prompt-modal-btn secondary' }, this.t('cancel'));
            const saveBtn = createElement('button', { className: 'prompt-modal-btn primary' }, isEdit ? this.t('save') : this.t('add'));

            modalActions.appendChild(cancelBtn);
            modalActions.appendChild(saveBtn);

            modalContent.appendChild(modalHeader);
            modalContent.appendChild(titleGroup);
            modalContent.appendChild(categoryGroup);
            modalContent.appendChild(contentGroup);
            modalContent.appendChild(modalActions);
            modal.appendChild(modalContent);
            document.body.appendChild(modal);

            cancelBtn.addEventListener('click', () => modal.remove());
            saveBtn.addEventListener('click', () => {
                const title = titleInput.value.trim();
                const content = contentTextarea.value.trim();
                if (!title || !content) {
                    alert(this.t('fillTitleContent'));
                    return;
                }

                if (isEdit) {
                    this.updatePrompt(prompt.id, { title, category: categoryInput.value.trim(), content });
                    showToast(this.t('promptUpdated'));
                } else {
                    this.addPrompt({ title, category: categoryInput.value.trim(), content });
                    showToast(this.t('promptAdded'));
                }
                modal.remove();
            });

            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.remove();
            });
        }

        findElementByComposedPath(e) {
            if (!e) return null;
            // Get the complete propagation path of the event (compatible with browsers without composedPath)
            const path = typeof e.composedPath === 'function' ? e.composedPath() : e.path || [];

            // Get the submit button selector array and merge it into a selector string
            const selectors = this.siteAdapter && typeof this.siteAdapter.getSubmitButtonSelectors === 'function' ? this.siteAdapter.getSubmitButtonSelectors() : [];
            const combinedSelector = selectors.length ? selectors.join(', ') : '';

            if (!combinedSelector) return null;

            // Find the first matching element in the path
            const foundElement = path.find((element) => element && element instanceof Element && typeof element.matches === 'function' && element.matches(combinedSelector));

            return foundElement || null;
        }

        bindEvents() {
            const searchInput = document.getElementById('prompt-search');
            if (searchInput) searchInput.addEventListener('input', (e) => this.refreshPromptList(e.target.value));

            const categories = document.getElementById('prompt-categories');
            if (categories) {
                categories.addEventListener('click', (e) => {
                    if (e.target.classList.contains('category-tag')) {
                        document.querySelectorAll('.category-tag').forEach((tag) => tag.classList.remove('active'));
                        e.target.classList.add('active');
                        this.refreshPromptList(document.getElementById('prompt-search')?.value || '');
                    }
                });
            }
            // Global shortcut key monitoring
            document.addEventListener('keydown', (e) => {
                // Alt + B: Scroll to bottom
                if (e.altKey && (e.key === 'b' || e.key === 'B')) {
                    e.preventDefault(); // Block browser default behavior
                    this.scrollToBottom();
                }
                // Alt+Z returns to the previous anchor point
                if (e.altKey && (e.key === 'z' || e.key === 'Z')) {
                    e.preventDefault();
                    this.handleAnchorClick();
                }
                // Alt+T (Top) Return to top
                if (e.altKey && (e.key === 't' || e.key === 'T')) {
                    e.preventDefault();
                    this.scrollToTop();
                }
            });
            document.getElementById('add-prompt')?.addEventListener('click', () => this.showEditModal());
            document.getElementById('prompt-list')?.addEventListener('click', (e) => {
                if (e.target.classList.contains('edit-prompt')) {
                    const prompt = this.prompts.find((p) => p.id === e.target.dataset.id);
                    if (prompt) this.showEditModal(prompt);
                } else if (e.target.classList.contains('delete-prompt')) {
                    if (confirm(this.t('confirmDelete'))) {
                        this.deletePrompt(e.target.dataset.id);
                        showToast(this.t('deleted'));
                    }
                } else if (e.target.classList.contains('copy-prompt')) {
                    const prompt = this.prompts.find((p) => p.id === e.target.dataset.id);
                    if (prompt) {
                        navigator.clipboard
                            .writeText(prompt.content)
                            .then(() => {
                                showToast(this.t('copied'));
                            })
                            .catch(() => {
                                // Downgrade plan
                                const textarea = document.createElement('textarea');
                                textarea.value = prompt.content;
                                document.body.appendChild(textarea);
                                textarea.select();
                                document.execCommand('copy');
                                document.body.removeChild(textarea);
                                showToast(this.t('copied'));
                            });
                    }
                }
            });

            document.getElementById('clear-prompt')?.addEventListener('click', () => {
                this.clearSelectedPrompt();
                // For Gemini Business, whether to clear with zero-width characters depends on the setting.
                if (this.siteAdapter instanceof GeminiBusinessAdapter) {
                    if (this.settings.clearTextareaOnSend) {
                        this.siteAdapter.clearTextarea(); // Insert zero-width characters
                    } else {
                        this.siteAdapter.clearTextareaNormal(); // Normal clear
                    }
                } else {
                    // Other adapters call their respective clearTextarea methods
                    this.siteAdapter.clearTextarea();
                }
                showToast(this.t('cleared'));
            });

            this.makeDraggable();

            // 2. Button click monitoring
            document.addEventListener('click', (e) => {
                // The delegate adapter checks whether it is an input box and automatically updates the reference.
                if (this.siteAdapter.isValidTextarea(e.target)) {
                    this.siteAdapter.textarea = e.target;
                } else {
                    const closest = e.target.closest('[contenteditable="true"], .ProseMirror, textarea');
                    if (closest && this.siteAdapter.isValidTextarea(closest)) {
                        this.siteAdapter.textarea = closest;
                    }
                }

                // Detect if send button is clicked
                const found = this.findElementByComposedPath(e);
                let matched = !!found;
                // If composedPath misses, try to use closest fallback (compatible with situations other than Shadow DOM)
                if (!matched && e && e.target && typeof e.target.closest === 'function') {
                    const selectors = this.siteAdapter && typeof this.siteAdapter.getSubmitButtonSelectors === 'function' ? this.siteAdapter.getSubmitButtonSelectors() : [];
                    const combined = selectors.length ? selectors.join(', ') : '';
                    if (combined) {
                        try {
                            matched = !!e.target.closest(combined);
                        } catch (err) {
                            matched = false;
                        }
                    }
                }

                if (matched) {
                    // If there is a selected prompt word, clear the floating bar
                    if (this.selectedPrompt) {
                        setTimeout(() => {
                            this.clearSelectedPrompt();
                        }, 100);
                    }
                    // For Gemini Business: fix Chinese input after sending regardless of whether prompt word is used or not
                    if (this.siteAdapter instanceof GeminiBusinessAdapter && this.settings.clearTextareaOnSend) {
                        setTimeout(() => {
                            this.siteAdapter.clearTextarea();
                        }, 200);
                    }
                }
            });

            // 3. Enter key to send monitoring
            document.addEventListener(
                'keydown',
                (e) => {
                    // Only handles the Enter key (without the Shift modifier to avoid interfering with line breaks)
                    if (e.key !== 'Enter' || e.shiftKey) return;

                    // Use composedPath to check if the event source comes from the input box (Shadow DOM compatible)
                    const path = typeof e.composedPath === 'function' ? e.composedPath() : e.path || [];
                    const isFromTextarea = path.some((element) => element && element instanceof Element && this.siteAdapter.isValidTextarea(element));

                    if (!isFromTextarea) return;

                    // Clean up logic
                    if (this.selectedPrompt) {
                        setTimeout(() => {
                            this.clearSelectedPrompt();
                        }, 100);
                    }
                    // For Gemini Business: fix Chinese input after sending regardless of whether prompt word is used or not
                    if (this.siteAdapter instanceof GeminiBusinessAdapter && this.settings.clearTextareaOnSend) {
                        setTimeout(() => {
                            this.siteAdapter.clearTextarea();
                        }, 200);
                    }
                },
                true,
            ); // Use the capture phase to ensure capture even in Shadow DOM scenarios

            document.getElementById('toggle-panel')?.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent bubbling and avoid triggering auto-hide
                this.togglePanel();
            });

            // 4. Global click monitoring (handling automatic hiding)
            document.addEventListener('click', (e) => {
                // If auto-hide is turned on and the panel is expanded
                if (this.settings.autoHidePanel && !this.isCollapsed) {
                    const panel = document.getElementById('gemini-helper-panel');
                    const toggleBtn = document.getElementById('toggle-panel');
                    const quickBtnGroup = document.getElementById('quick-btn-group');

                    // Check if the click target is outside the panel
                    // Note: toggleBtn and quickBtnGroup need to be excluded, as well as the panel itself
                    // Also exclude any elements within the panel
                    if (panel && !panel.contains(e.target) && !toggleBtn?.contains(e.target) && !quickBtnGroup?.contains(e.target)) {
                        // Additional security check: make sure you are not clicking on a popup within the panel (e.g. modal)
                        // Usually the modal is hung directly on the body, so if the modal is open and the modal content is clicked, it should not be hidden.
                        // But modals usually cover the full screen, and on click the modal mask is closed via the modal's own logic.
                        // The main focus here is to click on other parts of the page.

                        this.togglePanel();
                    }
                }
            });

            this.makeDraggable();

            // Initialize URL monitoring (processing SPA page jump)
            this.initUrlChangeObserver();

            // Update the position of the floating bar when the window size changes
            window.addEventListener('resize', () => {
                if (this.selectedPrompt) {
                    this.updateSelectedBarPosition();
                }
            });
        }

        initUrlChangeObserver() {
            let lastUrl = window.location.href;

            const checkUrl = () => {
                const currentUrl = window.location.href;
                if (currentUrl !== lastUrl) {
                    lastUrl = currentUrl;

                    // When the URL changes, stop recording first (to prevent errors from overwriting the persistent data of the new session)
                    this.readingProgressManager.stopRecording();

                    // Reset anchor point state in memory
                    this.anchorScrollTop = null;
                    this.anchorManager.reset();

                    // Clear the floating bar and selected prompt words when switching sessions
                    this.clearSelectedPrompt();

                    // Update tab title immediately when session switches
                    if (this.tabRenameManager && this.settings.tabSettings?.autoRenameTab) {
                        // Clear cached session names and force retrieval from new sessions
                        this.tabRenameManager.lastSessionName = null;
                        // Try updating multiple times as Gemini may take time to update the page title
                        [300, 800, 1500].forEach((delay) => {
                            setTimeout(() => {
                                this.tabRenameManager.updateTabName(true);
                            }, delay);
                        });
                    }

                    // Give the page some time to render and then try to resume.
                    setTimeout(() => {
                        this.restoreReadingProgress();
                        // After switching sessions, the textarea reference may become invalid and needs to be searched again.
                        this.siteAdapter.findTextarea();
                        // Only clear when the input box is successfully found to avoid the problem of selecting all
                        if (this.siteAdapter.textarea) {
                            this.siteAdapter.clearTextarea();
                        }
                    }, 1500);
                }
            };

            // 1. Monitor popstate (back/forward)
            window.addEventListener('popstate', checkUrl);

            // 2. Monkey patch pushState/replaceState
            const originalPushState = history.pushState;
            const originalReplaceState = history.replaceState;

            history.pushState = function () {
                originalPushState.apply(this, arguments);
                checkUrl();
            };

            history.replaceState = function () {
                originalReplaceState.apply(this, arguments);
                checkUrl();
            };

            // 3. The timer keeps track of everything (to prevent some frameworks from bypassing the history API)
            // Also used to detect the survival status of Sidebar Observer
            setInterval(() => {
                checkUrl();
                // Periodically check whether the Observer is alive (Zombie Check)
                if (this.conversationManager) {
                    this.conversationManager.checkObserverStatus();
                }
            }, 1000);
        }

        makeDraggable() {
            const panel = document.getElementById('gemini-helper-panel');
            const header = panel?.querySelector('.prompt-panel-header');
            if (!panel || !header) return;

            let isDragging = false;
            let offsetX = 0; // The offset of the mouse relative to the upper left corner of the panel
            let offsetY = 0;
            let hasDragged = false; // Whether the marker has been dragged before (used to determine whether boundary detection is required)

            header.addEventListener('mousedown', (e) => {
                if (e.target.closest('.prompt-panel-controls')) return;
                e.preventDefault(); // Prevent text from being selected

                // If it is currently in the adsorption state, cancel the adsorption first
                if (this.edgeSnapState) {
                    this.unsnap();
                }

                // Read the current actual position of the panel
                const rect = panel.getBoundingClientRect();

                // Calculates the offset of the mouse relative to the upper left corner of the panel (remains constant during the entire dragging process)
                offsetX = e.clientX - rect.left;
                offsetY = e.clientY - rect.top;

                // On first drag, switch CSS positioning from right+transform to left+top
                // In this way, there will be no jumping problem when dragging later.
                panel.style.left = rect.left + 'px';
                panel.style.top = rect.top + 'px';
                panel.style.right = 'auto'; // Clear right positioning
                panel.style.transform = 'none'; // Clear translateY(-50%)

                isDragging = true;
                hasDragged = true; // Mark has been dragged
                // Disable global text selection when dragging
                document.body.style.userSelect = 'none';
            });

            document.addEventListener('mousemove', (e) => {
                if (isDragging) {
                    e.preventDefault();
                    // Directly calculate the position of the upper left corner of the panel = mouse position - initial offset
                    panel.style.left = e.clientX - offsetX + 'px';
                    panel.style.top = e.clientY - offsetY + 'px';
                }
            });

            document.addEventListener('mouseup', (e) => {
                if (isDragging) {
                    isDragging = false;
                    // Restore text selection
                    document.body.style.userSelect = '';

                    // Edge snap detection (only when the function is turned on)
                    if (this.settings.edgeSnapHide) {
                        const rect = panel.getBoundingClientRect();
                        const snapThreshold = 30; // Trigger adsorption when 30px away from edge

                        if (rect.left < snapThreshold) {
                            // Snap to left edge
                            this.snapToEdge('left');
                        } else if (window.innerWidth - rect.right < snapThreshold) {
                            // Snap to right edge
                            this.snapToEdge('right');
                        }
                    }
                }
            });

            // Bounds detection: Make sure the panel is visible within the viewport
            const clampToViewport = () => {
                // Skip condition: has not been dragged or the panel has been collapsed or is in adsorption state
                if (!hasDragged || panel.classList.contains('collapsed') || this.edgeSnapState) return;

                const rect = panel.getBoundingClientRect();
                const vw = window.innerWidth;
                const vh = window.innerHeight;
                const margin = 10; // margin

                let newLeft = parseFloat(panel.style.left);
                let newTop = parseFloat(panel.style.top);

                // beyond right boundary
                if (rect.right > vw) newLeft = vw - rect.width - margin;
                // beyond lower boundary
                if (rect.bottom > vh) newTop = vh - rect.height - margin;
                // beyond left boundary
                if (rect.left < 0) newLeft = margin;
                // Beyond the upper boundary
                if (rect.top < 0) newTop = margin;

                panel.style.left = newLeft + 'px';
                panel.style.top = newTop + 'px';
            };

            window.addEventListener('resize', clampToViewport);

            // Automatic recovery of edge adsorption: When the mouse moves out of the panel, if there is a memorized adsorption state, the adsorption will be restored
            panel.addEventListener('mouseleave', (e) => {
                // Condition check: adsorption state + panel is not folded + edge adsorption function is on
                if (!this.edgeSnapState || this.isCollapsed || !this.settings.edgeSnapHide) return;

                // Exclude: Move the mouse to the shortcut button group
                const quickBtnGroup = document.getElementById('quick-btn-group');
                if (quickBtnGroup?.contains(e.relatedTarget)) return;

                // Restore snapping CSS classes and trigger bars
                panel.classList.add(`edge-snapped-${this.edgeSnapState}`);
                this.showEdgeTrigger(this.edgeSnapState);
            });
        }
    }

    function init() {
        try {
            console.log('Gemini Helper: Initializing...');
            // Initialize the site registry
            const siteRegistry = new SiteRegistry();
            siteRegistry.register(new GeminiBusinessAdapter()); // Prioritize detection
            siteRegistry.register(new GeminiAdapter());

            const currentAdapter = siteRegistry.detect();

            if (!currentAdapter) {
                console.log('Gemini Helper: Current site not matched, skipping initialization.');
                return;
            }

            console.log(`Gemini Helper: Matched site - ${currentAdapter.getName()}`);

            setTimeout(() => {
                try {
                    console.log('Gemini Helper: Creating instance...');
                    window.geminiHelper = new GeminiHelper(siteRegistry);
                    console.log('Gemini Helper: Instance created successfully.');
                } catch (error) {
                    console.error('Gemini Helper: Startup failed (Constructor Error)', error);
                }
            }, 2000);
        } catch (e) {
            console.error('Gemini Helper: Initialization failed (Init Error)', e);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
