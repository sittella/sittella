# Shared private helpers for the built-in `browser`, `desktop` and `feeds` namespaces.
#
# The kernel runs this file once per session (and again when its version changes) in the
# session namespace, before any facade file. Every name here is private (`_st_` / `_St`):
# the variable list hides underscore names and scripts keep the public ones.
# Facade files may use these helpers; they must not import each other.
#
# Monty subset: no `del`, `__getattr__` fallback, `len()` on instances, `bool()` via
# `__bool__`, builtin subclassing, super(), decorators, globals(), yield, async with/for
# or eval. Host bindings (`_sittella_show`, ...) are bound before every run and are looked up
# when a function runs, never captured at import time.

import base64 as _st_base64

_ST_DOMAINS = ("browser", "desktop", "process", "timer", "channel")
_ST_RECORD_METHODS = ("get", "to_dict", "keys", "values")


class _StMissing:
    pass


_ST_MISSING = _StMissing()


class _StRecord:
    # A read-only view of a JSON object: each key is an attribute (nested objects are
    # records, lists are converted item by item) and item access works as on a dict, with
    # keys(), values(), items() and to_dict(); dict(r.items()) copies it. Common receipt and
    # event fields read as None when a payload lacks them; item access (`r["case"]`) still
    # raises KeyError for an absent key. Keys that are not str, start with `_st_` or `__`, or
    # are named like a method are reachable only as `r[key]`. A payload field named `items`
    # (a page of rows or feed items) is that field, not the method.
    case = None
    value = None
    effect = None
    id = None
    seq = None
    status = None
    filename = None
    path = None
    error = None
    kind = None
    name = None
    url = None
    text = None
    title = None
    state = None
    reason = None
    delivery = None
    route = None
    steps = None
    evidence = None
    elapsed_ms = None
    count = None
    total = None
    cursor = None
    data = None
    mime = None
    source = None
    source_index = None

    def __init__(self, data=None):
        if data is None:
            data = {}
        if isinstance(data, _StRecord):
            data = data.to_dict()
        if not isinstance(data, dict):
            raise TypeError("_StRecord expects a dict, not " + type(data).__name__)
        keys = []
        extra = {}
        for key in data:
            value = _st_record(data[key])
            keys.append(key)
            if (
                isinstance(key, str)
                and not key.startswith("_st_")
                and not key.startswith("__")
                and key not in _ST_RECORD_METHODS
            ):
                setattr(self, key, value)
            else:
                extra[key] = value
        self._st_keys = tuple(keys)
        if extra:
            self._st_extra = extra

    def _st_lookup(self, key, default):
        if key not in self._st_keys:
            return default
        extra = getattr(self, "_st_extra", None)
        if extra is not None and key in extra:
            return extra[key]
        return getattr(self, key)

    def __getitem__(self, key):
        value = self._st_lookup(key, _ST_MISSING)
        if value is _ST_MISSING:
            raise KeyError(key)
        return value

    def get(self, key, default=None):
        return self._st_lookup(key, default)

    def keys(self):
        return list(self._st_keys)

    def values(self):
        return [self._st_lookup(key, None) for key in self._st_keys]

    def items(self):
        return [(key, self._st_lookup(key, None)) for key in self._st_keys]

    def __contains__(self, key):
        return key in self._st_keys

    def __iter__(self):
        return iter(list(self._st_keys))

    def __eq__(self, other):
        if isinstance(other, _StRecord):
            other = other.to_dict()
        return isinstance(other, dict) and self.to_dict() == other

    def to_dict(self):
        out = {}
        for key in self._st_keys:
            out[key] = _st_plain(self._st_lookup(key, None))
        return out

    def __repr__(self):
        return "_StRecord(" + repr(self.to_dict()) + ")"


def _st_record(data):
    """A dict as an `_StRecord`, lists and tuples converted item by item, other values as they are."""
    if isinstance(data, _StRecord):
        return data
    if isinstance(data, dict):
        return _StRecord(data)
    if isinstance(data, (list, tuple)):
        return [_st_record(item) for item in data]
    return data


def _st_plain(value):
    """Plain JSON-shaped data: records become dicts and tuples lists, recursively."""
    if isinstance(value, _StRecord):
        return value.to_dict()
    if isinstance(value, dict):
        out = {}
        for key in value:
            out[key] = _st_plain(value[key])
        return out
    if isinstance(value, (list, tuple)):
        return [_st_plain(item) for item in value]
    return value


def _st_options(**options):
    """The keyword arguments that are not None."""
    return {key: options[key] for key in options if options[key] is not None}


def _st_source(domain, target=None, kind="", options=None):
    """A plain source descriptor: {"domain", "target", "kind", "options"}."""
    if domain not in _ST_DOMAINS:
        raise ValueError(
            "source domain must be one of " + ", ".join(_ST_DOMAINS) + ", not " + repr(domain)
        )
    if not isinstance(kind, str) or not kind:
        raise ValueError("source kind must be a non-empty str, not " + repr(kind))
    plain_target = {} if target is None else _st_plain(target)
    if not isinstance(plain_target, dict):
        raise TypeError("source target must be a dict, not " + type(plain_target).__name__)
    plain_options = {} if options is None else _st_plain(options)
    if not isinstance(plain_options, dict):
        raise TypeError("source options must be a dict, not " + type(plain_options).__name__)
    kept = {key: plain_options[key] for key in plain_options if plain_options[key] is not None}
    return {"domain": domain, "target": plain_target, "kind": kind, "options": kept}


def _st_is_source(value):
    """Whether a value is a source descriptor built by `_st_source` (or the same shape)."""
    return (
        isinstance(value, dict)
        and isinstance(value.get("domain"), str)
        and isinstance(value.get("target"), dict)
        and isinstance(value.get("kind"), str)
    )


def _st_active(root):
    """Whether the namespace `root` is offered in this run."""
    try:
        return root in _st_facades
    except NameError:
        return False


async def _st_show(mime, data):
    """Shows an image (or other media the host accepts) in this run's output; returns None."""
    if not isinstance(mime, str) or not mime:
        raise TypeError("_st_show(): mime must be a non-empty str")
    if isinstance(data, bytes):
        data = _st_base64.b64encode(data).decode("ascii")
    if not isinstance(data, str):
        raise TypeError("_st_show(): data must be base64 str or bytes, not " + type(data).__name__)
    # The host answers with its own transport record (image indexes); scripts get None.
    await _sittella_show(mime=mime, data=data)
    return None
