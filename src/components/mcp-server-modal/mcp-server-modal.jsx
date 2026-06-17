import PropTypes from 'prop-types';
import React from 'react';

import styles from './mcp-server-modal.css';

const MCPServerModal = props => {
    const [status, setStatus] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState(null);

    const refresh = React.useCallback(async () => {
        if (!props.open || !props.mcpServer) {
            return;
        }
        try {
            setError(null);
            setStatus(await props.mcpServer.getStatus());
        } catch (e) {
            setError(e && e.message ? e.message : `${e}`);
        }
    }, [props.open, props.mcpServer]);

    React.useEffect(() => {
        refresh();
    }, [refresh]);

    if (!props.open) {
        return null;
    }

    const runAction = async action => {
        setBusy(true);
        setError(null);
        try {
            setStatus(await action());
        } catch (e) {
            setError(e && e.message ? e.message : `${e}`);
        } finally {
            setBusy(false);
        }
    };

    const running = status && status.running;

    return (
        <div className={styles.backdrop}>
            <div
                className={styles.modal}
                role="dialog"
                aria-modal="true"
                aria-label="MCP服务器"
            >
                <div className={styles.header}>
                    <div className={styles.title}>{'MCP服务器'}</div>
                    <button
                        className={styles.closeButton}
                        type="button"
                        onClick={props.onClose}
                    >
                        {'×'}
                    </button>
                </div>
                <div className={styles.body}>
                    <div className={styles.row}>
                        <span className={styles.label}>{'状态'}</span>
                        <span className={running ? styles.running : styles.stopped}>
                            {running ? '运行中' : '已停止'}
                        </span>
                    </div>
                    <div className={styles.row}>
                        <span className={styles.label}>{'地址'}</span>
                        <code className={styles.code}>{status ? status.url : 'http://127.0.0.1:8923/mcp'}</code>
                    </div>
                    {error ? <div className={styles.error}>{error}</div> : null}
                </div>
                <div className={styles.footer}>
                    <button
                        className={styles.primaryButton}
                        disabled={busy || running}
                        type="button"
                        onClick={() => runAction(props.mcpServer.start)}
                    >
                        {'启动'}
                    </button>
                    <button
                        className={styles.secondaryButton}
                        disabled={busy || !running}
                        type="button"
                        onClick={() => runAction(props.mcpServer.stop)}
                    >
                        {'停止'}
                    </button>
                </div>
            </div>
        </div>
    );
};

MCPServerModal.propTypes = {
    mcpServer: PropTypes.shape({
        getStatus: PropTypes.func.isRequired,
        start: PropTypes.func.isRequired,
        stop: PropTypes.func.isRequired
    }),
    onClose: PropTypes.func.isRequired,
    open: PropTypes.bool.isRequired
};

export default MCPServerModal;
