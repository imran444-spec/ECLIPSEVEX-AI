from pathlib import Path
import shutil
import sys
import time

p = Path("android/app/src/main/java/com/eclipsevex/ai/MainActivity.kt")
s = p.read_text()

old_timer = '''        var elapsedSeconds by remember(message.processId) {
            mutableStateOf(0)
        }

        LaunchedEffect(message.processId) {
            while (true) {
                kotlinx.coroutines.delay(1000)
                elapsedSeconds++
            }
        }
'''

new_timer = '''        var nowMs by remember {
            mutableStateOf(System.currentTimeMillis())
        }

        LaunchedEffect(message.processStartedAtMs) {
            while (true) {
                nowMs = System.currentTimeMillis()
                kotlinx.coroutines.delay(1000)
            }
        }

        val startedAtMs = message.processStartedAtMs
            .takeIf { it > 0L } ?: nowMs
        val elapsedSeconds =
            ((nowMs - startedAtMs).coerceAtLeast(0L) / 1000L).toInt()
'''

old_ui = '''            Column(
                verticalArrangement = Arrangement.spacedBy(2.dp)
            ) {
                Text(
                    text = message.text,
                    color = EclipseMuted,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Normal
                )

                val minutes = elapsedSeconds / 60
                val seconds = elapsedSeconds % 60

                Text(
                    text = "%02d:%02d".format(minutes, seconds),
                    color = EclipseMuted.copy(alpha = 0.75f),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Normal
                )
            }
'''

new_ui = '''            Row(
                modifier = Modifier.weight(1f),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = message.text,
                    modifier = Modifier.weight(1f),
                    color = EclipseMuted,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Normal,
                    maxLines = 1,
                    overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
                )

                val minutes = elapsedSeconds / 60
                val seconds = elapsedSeconds % 60

                Text(
                    text = "%02d:%02d".format(minutes, seconds),
                    color = EclipseMuted.copy(alpha = 0.75f),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Normal,
                    maxLines = 1
                )
            }
'''

if "processStartedAtMs" in s:
    print("STOP: processStartedAtMs already exists; no changes made.")
    sys.exit(1)

if s.count(old_timer) != 1:
    print("STOP: Expected timer block was not found exactly once; no changes made.")
    sys.exit(1)

if s.count(old_ui) != 1:
    print("STOP: Expected UI block was not found exactly once; no changes made.")
    sys.exit(1)

data_field = '''    val processId: String? = null,
    val processStatus: String? = null,
'''
if s.count(data_field) != 1:
    print("STOP: Expected ChatMessage fields were not found exactly once.")
    sys.exit(1)

backup = p.with_name(
    p.name + ".before-live-ui-" + time.strftime("%Y%m%d-%H%M%S")
)
shutil.copy2(p, backup)

s = s.replace(
    data_field,
    data_field + "    val processStartedAtMs: Long = 0L,\n",
    1
)
s = s.replace(old_timer, new_timer, 1)
s = s.replace(old_ui, new_ui, 1)

if "processStartedAtMs: Long = 0L" not in s:
    print("STOP: Verification failed; restoring backup.")
    shutil.copy2(backup, p)
    sys.exit(1)

p.write_text(s)
print("PATCH APPLIED: timer and one-line UI only")
print("Backup:", backup)
