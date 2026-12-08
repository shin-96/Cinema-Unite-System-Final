<?php

/** Reverse a UTF-8 string that was accidentally imported as Windows-1252. */
function repairPermissionText(?string $value): ?string
{
    if ($value === null) return null;
    for ($pass = 0; $pass < 2; $pass++) {
        // MySQL latin1 also preserves undefined Windows-1252 control bytes.
        $candidate = '';
        foreach (preg_split('//u', $value, -1, PREG_SPLIT_NO_EMPTY) as $character) {
            $byte = @iconv('UTF-8', 'Windows-1252', $character);
            if ($byte === false) $byte = @iconv('UTF-8', 'ISO-8859-1', $character);
            if ($byte === false) { $candidate = false; break; }
            $candidate .= $byte;
        }
        if ($candidate === false || $candidate === $value || preg_match('//u', $candidate) !== 1) break;
        $value = $candidate;
    }
    return $value;
}
