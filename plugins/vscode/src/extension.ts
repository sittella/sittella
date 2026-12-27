
/* eslint-disable @typescript-eslint/naming-convention */
import * as vscode from 'vscode';
import * as statusBar from "./statusBar";
import * as codeLens from "./codeLens";
import * as interactiveDiff from "./interactiveDiff";
import * as estate from "./estate";
import * as fetchAPI from "./fetchAPI";
import * as sidebar from "./sidebar";
import * as launchRust from "./launchRust";
import { SittellaConsoleProvider } from './rconsoleProvider';
import { QuickActionProvider } from "./quickProvider";

import * as os from 'os';
import * as path from 'path';
import { Mode } from "./estate";
import { fileURLToPath } from 'url';
import { ChatTab } from './chatTab';
import { code_lens_execute } from './codeLens';
import { registerSittellaDiffContentProvider } from './nativeDiff';
import { installIdeConsoleCapture } from './ideLogBuffer';
import { registerNativeHostRelease } from './nativeHostRelease';


declare global {
    var rust_binary_blob: launchRust.RustBinaryBlob|undefined;
    var status_bar: statusBar.StatusBarMenu;
    var side_panel: sidebar.PanelWebview|undefined;
    // var streamlined_login_ticket: string;
    // var streamlined_login_countdown: number;
    // var user_logged_in: string;
    // var user_active_plan: string;
    // var user_metering_balance: number;
    // var api_key: string;
    var global_context: vscode.ExtensionContext;
    var last_positive_result: number;
    var chat_models: string[];
    var chat_default_model: string;
    var have_caps: boolean;
    // TODO: remove this.
    var open_chat_tabs: ChatTab[];
    var comment_disposables: vscode.Disposable[];
    var comment_file_uri: vscode.Uri|undefined;
    var is_chat_streaming: boolean | undefined;
    var open_chat_panels: Record<string, vscode.WebviewPanel>;
    var ide_log_capture_uninstall: (() => void) | undefined;

    var toolbox_config: launchRust.ToolboxConfig | undefined;
    var toolbox_command_disposables: vscode.Disposable[];

}

async function pressed_call_chat(n = 0) {
    let editor = vscode.window.activeTextEditor;
    if(global.side_panel && !global.side_panel._view) {

        await vscode.commands.executeCommand(sidebar.default.viewType + ".focus");

        const delay = (n + 1) * 10;
        if(delay > 200) { return; }

        setTimeout(() => pressed_call_chat(n + 1), delay);
        return;
    } else if (global.side_panel && global.side_panel._view && !global.side_panel?._view?.visible) {
        global.side_panel._view.show();
    }

    global.side_panel?.newChat();
}


async function pressed_escape()
{
    console.log(["pressed_escape"]);
    let editor = vscode.window.activeTextEditor;
    if (global.comment_disposables) {
        // let original_editor_uri = rconsoleProvider.sittella_console_close();
        let original_editor_uri = SittellaConsoleProvider.close_all_consoles();
        if (original_editor_uri !== undefined) {
            let original_editor = vscode.window.visibleTextEditors.find((e) => {
                return e.document.uri === original_editor_uri;
            });
            if (original_editor) {
                editor = original_editor;
            }
        }
        // don't return, remove all other things too -- we are here because Esc in the comment thread
    }
    if (editor) {
        let state = estate.state_of_editor(editor, "pressed_escape");
        global.side_panel?.toolEditChange(editor.document.uri.fsPath, false);
        if (state) {
            state.diff_lens_pos = Number.MAX_SAFE_INTEGER;
            codeLens.quick_refresh();
        }
        if (state && (state.get_mode() === Mode.Diff || state.get_mode() === Mode.DiffWait)) {
            if (state.get_mode() === Mode.DiffWait) {
                await fetchAPI.cancel_all_requests_and_wait_until_finished();
            }
            if (state.highlight_json_backup !== undefined) {
                await estate.switch_mode(state, Mode.Highlight);
            } else {
                await estate.switch_mode(state, Mode.Normal);
            }
        } else if (state && state.get_mode() === Mode.Highlight) {
            await estate.back_to_normal(state);
        }
        if (state && state.get_mode() === Mode.Normal) {
            await vscode.commands.executeCommand('setContext', 'sittellacx.runEsc', false);
            console.log(["ESC OFF"]);
        }
    }
}


async function pressed_tab()
{
    let editor = vscode.window.activeTextEditor;
    if (global.comment_disposables) {
        // let original_editor_uri = rconsoleProvider.sittella_console_close();
        let original_editor_uri = SittellaConsoleProvider.close_all_consoles();
        if (original_editor_uri !== undefined) {
            let original_editor = vscode.window.visibleTextEditors.find((e) => {
                return e.document.uri === original_editor_uri;
            });
            if (original_editor) {
                editor = original_editor;
            }
        }
        // fall through, accept the diff
    }
    if (editor) {
        let state = estate.state_of_editor(editor, "pressed_tab");
        if (state && state.get_mode() === Mode.Diff) {
            interactiveDiff.like_and_accept(editor);
        } else {
            vscode.commands.executeCommand("setContext", "sittellacx.runTab", false);
        }
    }
}


async function code_lens_clicked(arg0: any, arg1: any, range: vscode.Range)
{
    let editor = vscode.window.activeTextEditor;
    if (editor) {
        let state = estate.state_of_editor(editor, "code_lens_clicked");
        if (!state) {
            return;
        }
        if (arg0 === "APPROVE") {
            await interactiveDiff.like_and_accept(editor);
            // rconsoleProvider.sittella_console_close();
            SittellaConsoleProvider.close_all_consoles();
        } else if (arg0 === "REJECT") {
            await pressed_escape();  // might return to highlight
        } else if (arg0 === "RERUN") {
            await rollback_and_regen(editor);
        } else {
            if (arg0.startsWith('CUSTOMLENS:')) {
                let custom_lens_name = arg0.substring("CUSTOMLENS:".length);
                code_lens_execute(custom_lens_name, range);
            }
        }
    }
}

async function f1_pressed()
{
    pressed_call_chat();
}

export function activate(context: vscode.ExtensionContext)
{
    const reconcileHostRelease = registerNativeHostRelease(context);
    global.ide_log_capture_uninstall = installIdeConsoleCapture();
    global.global_context = context;
    global.last_positive_result = 0;
    global.chat_models = [];
    global.have_caps = false;
    global.chat_default_model = "";
    let disposable2 = vscode.commands.registerCommand('sittellacmd.codeLensClicked', code_lens_clicked);
    global.status_bar = new statusBar.StatusBarMenu();
    global.status_bar.createStatusBarBlock(context);
    global.open_chat_tabs = [];
    global.toolbox_command_disposables = [];

    context.subscriptions.push(vscode.commands.registerCommand("sittellacmd.statusBarClick", status_bar_clicked));
    context.subscriptions.push(vscode.commands.registerCommand("sittellacmd.refreshIndexingStatus", async () => {
        const owner = global.rust_binary_blob;
        if (!owner) {
            void vscode.window.showWarningMessage("Sittella indexing status refresh is unavailable.");
            return;
        }
        await owner.refresh_indexing_status(result => {
            if (global.rust_binary_blob !== owner) { return; }
            switch (result) {
                case "requested":
                    void vscode.window.showInformationMessage("Sittella indexing status refresh requested.");
                    break;
                case "unavailable":
                    void vscode.window.showWarningMessage("Sittella indexing status refresh is unavailable.");
                    break;
                case "failed":
                    void vscode.window.showWarningMessage("Could not request a Sittella indexing status refresh.");
                    break;
            }
        });
    }));

    codeLens.save_provider(new codeLens.LensProvider());
    if (codeLens.global_provider) {
        context.subscriptions.push(vscode.languages.registerCodeLensProvider({ scheme: "file" }, codeLens.global_provider));
    }


    // const quickProvider = new QuickActionProvider();
    // vscode.languages.registerCodeActionsProvider({pattern: "**"},quickProvider,
    //     {
    //         providedCodeActionKinds: [
    //         //   vscode.CodeActionKind.RefactorRewrite,
    //           vscode.CodeActionKind.QuickFix,
    //         ],
    //     }
    // );
    // context.subscriptions.push(quickProvider);

    // for (const action of QuickActionProvider.actions_static_list) {
    //     context.subscriptions.push(
    //       vscode.commands.registerCommand(
    //         `sittellacmd.${action.id}`,
    //         (actionId: string, diagnosticMessage: string) => QuickActionProvider.handleAction(actionId, diagnosticMessage)
    //       )
    //     );
    // }

    let disposable4 = vscode.commands.registerCommand('sittellacmd.esc', pressed_escape);
    let disposable5 = vscode.commands.registerCommand('sittellacmd.tab', pressed_tab);
    let disposable3 = vscode.commands.registerCommand('sittellacmd.activateToolbox', f1_pressed);
    let disposable6 = vscode.commands.registerCommand('sittellacmd.callChat', pressed_call_chat);

    let toolbar_command_disposable = new vscode.Disposable(() => {
        global.toolbox_command_disposables.forEach(d => d.dispose());
    });

    context.subscriptions.push(disposable2);
    context.subscriptions.push(disposable3);
    context.subscriptions.push(disposable4);
    context.subscriptions.push(disposable5);
    context.subscriptions.push(disposable6);
    context.subscriptions.push(toolbar_command_disposable);

    context.subscriptions.push(vscode.commands.registerCommand("sittellacmd.attachFile", (file) => {
        if(file.scheme !== "file") { return; }
        global.side_panel?.attachFile(file.fsPath);
    }));

    global.rust_binary_blob = new launchRust.RustBinaryBlob(
        fileURLToPath(vscode.Uri.joinPath(context.extensionUri, "assets").toString()),
        context.globalStorageUri.fsPath,
    );
    context.subscriptions.push(new vscode.Disposable(global.rust_binary_blob.on_customization_changed(() => codeLens.quick_refresh())));
    context.subscriptions.push(new vscode.Disposable(global.rust_binary_blob.on_project_ready(reconcileHostRelease)));
    void global.rust_binary_blob.settings_changed();
    context.subscriptions.push(vscode.workspace.onDidChangeWorkspaceFolders(() => {
        global.rust_binary_blob?.workspace_folders_changed();
    }));

    global.side_panel = new sidebar.PanelWebview(context);
    let view = vscode.window.registerWebviewViewProvider(
        sidebar.PanelWebview.viewType,
        global.side_panel,
        {webviewOptions: {retainContextWhenHidden: true}}
    );
    context.subscriptions.push(view);

    registerSittellaDiffContentProvider(context);

    let settingsCommand = vscode.commands.registerCommand('sittellacmd.openSettings', () => {
        return vscode.commands.executeCommand('workbench.action.openSettings', '@ext:sittella.sittella');
    });
    context.subscriptions.push(settingsCommand);

    context.subscriptions.push(...statusBar.status_bar_init());
    context.subscriptions.push(...estate.estate_init());

    const home = path.posix.format(path.parse(os.homedir()));
    const toolbox_config_file_posix_path = path.posix.join(
        home,
        ".cache",
        "sittella",
        "customization.yaml"
    );

    const toolbox_config_file_uri = vscode.Uri.file(toolbox_config_file_posix_path);

    const openPromptCustomizationPage = vscode.commands.registerCommand(
        "sittellacmd.openPromptCustomizationPage",
        () => vscode.commands.executeCommand("vscode.open", toolbox_config_file_uri)
    );

    context.subscriptions.push(openPromptCustomizationPage);


    let config_debounce: NodeJS.Timeout|undefined;
    context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(e => {
        if (
            e.affectsConfiguration("sittella.xDebug") ||
            e.affectsConfiguration("sittella.insecureSSL") ||
            e.affectsConfiguration("sittella.ast") ||
            e.affectsConfiguration("sittella.astFileLimit") ||
            e.affectsConfiguration("sittella.codegraph") ||
            e.affectsConfiguration("sittella.codegraphFileLimit") ||
            e.affectsConfiguration("sittella.daemonPort") ||
            e.affectsConfiguration("sittella.binaryPath") ||
            e.affectsConfiguration("sittella.xperimental")
        ) {
            if (config_debounce) {
                clearTimeout(config_debounce);
            }
            config_debounce = setTimeout(() => {
                if (global.rust_binary_blob) {
                    global.rust_binary_blob.settings_changed();
                }
            }, 1000);
        }

        if (
            e.affectsConfiguration("sittella.ast") ||
            e.affectsConfiguration("sittella.astFileLimit") ||
            e.affectsConfiguration("sittella.codegraph") ||
            e.affectsConfiguration("sittella.codegraphFileLimit")
        ) {
            vscode.window.showInformationMessage("Sittella indexing setting changes are sent to the daemon. Existing workers may need `sittella restart <project>` to apply them.");
        }
    }));

    const quickProvider = new QuickActionProvider();
    context.subscriptions.push(
        vscode.languages.registerCodeActionsProvider(
            { pattern: "**" },
            quickProvider,
            {
                providedCodeActionKinds: QuickActionProvider.providedCodeActionKinds
            }
        )
    );
}

export async function rollback_and_regen(editor: vscode.TextEditor)
{
    let state = estate.state_of_editor(editor, "rollback_and_regen");
    if (state) {
        await estate.switch_mode(state, Mode.Normal);  // dislike_and_rollback inside
        // await interactiveDiff.query_the_same_thing_again(editor);
    }
}


export async function ask_and_save_intent(): Promise<boolean>
{
    let editor = vscode.window.activeTextEditor;
    if (!editor) {
        return false;
    }
    let selection = editor.selection;
    let selection_empty = selection.isEmpty;
    let intent: string | undefined = estate.global_intent;
    intent = await vscode.window.showInputBox({
        title: (selection_empty ?
            "What would you like to do? (this action highlights code first)" :
            "What would you like to do with the selected code?"),
        value: estate.global_intent,
        valueSelection: [0, 80],
        placeHolder: 'Convert to list comprehension',
    });
    if (intent) {
        estate.save_intent(intent);
        return true;
    }
    return false;
}


// export async function follow_intent_highlight(intent: string, function_name: string, model_name: string, third_party: boolean)
// {
//     let editor = vscode.window.activeTextEditor;
//     if (!editor) {
//         return;
//     }
//     if (!intent) {
//         return;
//     }
//     await highlight.query_highlight(editor, intent, function_name, model_name, third_party);
// }

// export async function follow_intent_diff(intent: string, function_name: string, model_name: string, third_party: boolean)
// {
//     let editor = vscode.window.activeTextEditor;
//     if (!editor) {
//         return;
//     }
//     if (!intent) {
//         return;
//     }
//     let selection = editor.selection;
//     // empty selection will become current line selection
//     editor.selection = new vscode.Selection(selection.start, selection.start);  // this clears the selection, moves cursor up
//     if (selection.end.line > selection.start.line && selection.end.character === 0) {
//         let end_pos_in_chars = editor.document.lineAt(selection.end.line - 1).range.end.character;
//         selection = new vscode.Selection(
//             selection.start,
//             new vscode.Position(selection.end.line - 1, end_pos_in_chars)
//         );
//     }
//     estate.save_intent(intent);
//     await interactiveDiff.query_diff(editor, selection, function_name || "diff-selection", model_name, third_party);
// }


export async function deactivate(context: vscode.ExtensionContext)
{
    // global.global_context = undefined;
    if (global.rust_binary_blob) {
        await global.rust_binary_blob.terminate();
        global.rust_binary_blob = undefined;
    }
    if (global.ide_log_capture_uninstall) {
        global.ide_log_capture_uninstall();
        global.ide_log_capture_uninstall = undefined;
    }
}


export async function status_bar_clicked()
{
    const selection = global.status_bar.codegraph_limit_hit
        ? await vscode.window.showInformationMessage(
            "Sittella reached the CodeGraph file limit. Increase the limit or disable indexing in settings.",
            "Open Settings",
        )
        : await vscode.window.showInformationMessage(
            "Open Sittella chat or change the extension settings.",
            "Open Chat",
            "Open Settings",
        );
    if (selection === "Open Settings") {
        await vscode.commands.executeCommand("sittellacmd.openSettings");
    } else if (selection === "Open Chat") {
        await vscode.commands.executeCommand("sittellacmd.callChat");
    }
}
